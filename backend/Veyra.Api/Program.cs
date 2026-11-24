using Microsoft.EntityFrameworkCore;
using Veyra.Application.Training;
using Veyra.Domain.Training;
using Veyra.Infrastructure.Persistence;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddOpenApi();
builder.Services.AddDbContext<VeyraDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("Veyra")));

builder.Services.AddCors(options =>
{
    options.AddPolicy("VeyraWeb", policy =>
        policy.WithOrigins("http://localhost:5173")
            .AllowAnyHeader()
            .AllowAnyMethod());
});

var app = builder.Build();

app.UseCors("VeyraWeb");

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();

    // Convenient for the initial local starter. Switch to EF migrations
    // before evolving the database schema or deploying to production.
    await using var scope = app.Services.CreateAsyncScope();
    var db = scope.ServiceProvider.GetRequiredService<VeyraDbContext>();
    await db.Database.EnsureCreatedAsync();
    await DatabaseSeeder.SeedAsync(db);
}

app.MapGet("/health", () => Results.Ok(new { status = "healthy", application = "Veyra.Api" }));

var training = app.MapGroup("/api/training");

training.MapGet("/overview", async (VeyraDbContext db) =>
{
    var now = DateTime.UtcNow;
    var startOfWeek = now.Date.AddDays(-(((int)now.DayOfWeek + 6) % 7));
    var workouts = await db.Workouts
        .Where(x => x.PerformedAtUtc >= startOfWeek)
        .ToListAsync();

    var runs = await db.RunningSessions
        .Where(x => x.PerformedAtUtc >= startOfWeek)
        .ToListAsync();

    return Results.Ok(new TrainingOverviewDto(
        workouts.Count,
        runs.Sum(x => x.DistanceKm),
        workouts.Sum(x => x.DurationMinutes),
        await db.Exercises.CountAsync(),
        await db.Workouts.CountAsync()));
});

training.MapGet("/exercises", async (VeyraDbContext db) =>
{
    var exercises = await db.Exercises
        .OrderBy(x => x.MuscleGroup)
        .ThenBy(x => x.Name)
        .Select(x => new ExerciseDto(x.Id, x.Name, x.MuscleGroup, x.Equipment, x.IsCustom))
        .ToListAsync();

    return Results.Ok(exercises);
});

training.MapPost("/exercises", async Task<IResult> (CreateExerciseRequest request, VeyraDbContext db) =>
{
    if (string.IsNullOrWhiteSpace(request.Name))
        return Results.ValidationProblem(new Dictionary<string, string[]>
        {
            ["name"] = ["Exercise name is required."]
        });

    var exercise = new Exercise
    {
        Name = request.Name.Trim(),
        MuscleGroup = request.MuscleGroup.Trim(),
        Equipment = request.Equipment.Trim(),
        IsCustom = true
    };

    db.Exercises.Add(exercise);
    await db.SaveChangesAsync();

    return Results.Created($"/api/training/exercises/{exercise.Id}",
        new ExerciseDto(exercise.Id, exercise.Name, exercise.MuscleGroup, exercise.Equipment, exercise.IsCustom));
});

training.MapGet("/workouts", async (VeyraDbContext db) =>
{
    var workouts = await db.Workouts
        .Include(x => x.Exercises).ThenInclude(x => x.Exercise)
        .Include(x => x.Exercises).ThenInclude(x => x.Sets)
        .OrderByDescending(x => x.PerformedAtUtc)
        .Take(100)
        .ToListAsync();

    return Results.Ok(workouts.Select(ToWorkoutDto));
});

training.MapGet("/workouts/{id:guid}", async (Guid id, VeyraDbContext db) =>
{
    var workout = await db.Workouts
        .Include(x => x.Exercises).ThenInclude(x => x.Exercise)
        .Include(x => x.Exercises).ThenInclude(x => x.Sets)
        .FirstOrDefaultAsync(x => x.Id == id);

    return workout is null ? (IResult)Results.NotFound() : Results.Ok(ToWorkoutDto(workout));
});

training.MapPost("/workouts", async Task<IResult> (CreateWorkoutRequest request, VeyraDbContext db) =>
{
    if (string.IsNullOrWhiteSpace(request.Name))
        return Results.ValidationProblem(new Dictionary<string, string[]>
        {
            ["name"] = ["Workout name is required."]
        });

    if (request.DurationMinutes < 0 || request.Exercises.Count == 0)
        return Results.ValidationProblem(new Dictionary<string, string[]>
        {
            ["workout"] = ["Add at least one exercise and a valid duration."]
        });

    var exerciseIds = request.Exercises.Select(x => x.ExerciseId).Distinct().ToList();
    var existingIds = await db.Exercises
        .Where(x => exerciseIds.Contains(x.Id))
        .Select(x => x.Id)
        .ToListAsync();

    if (existingIds.Count != exerciseIds.Count)
        return Results.ValidationProblem(new Dictionary<string, string[]>
        {
            ["exercises"] = ["One or more exercises do not exist."]
        });

    if (request.Exercises.Any(x => x.Sets.Count == 0 ||
        x.Sets.Any(s => s.Reps <= 0 || s.WeightKg < 0)))
        return Results.ValidationProblem(new Dictionary<string, string[]>
        {
            ["sets"] = ["Each exercise needs at least one set with valid reps and weight."]
        });

    var workout = new Workout
    {
        Name = request.Name.Trim(),
        PerformedAtUtc = request.PerformedAtUtc.Kind == DateTimeKind.Utc
            ? request.PerformedAtUtc
            : DateTime.SpecifyKind(request.PerformedAtUtc, DateTimeKind.Utc),
        Notes = request.Notes,
        DurationMinutes = request.DurationMinutes,
        Exercises = request.Exercises.Select((item, index) => new WorkoutExercise
        {
            ExerciseId = item.ExerciseId,
            SortOrder = index,
            Sets = item.Sets.Select((set, setIndex) => new WorkoutSet
            {
                SetNumber = setIndex + 1,
                Reps = set.Reps,
                WeightKg = set.WeightKg
            }).ToList()
        }).ToList()
    };

    db.Workouts.Add(workout);
    await db.SaveChangesAsync();

    await db.Entry(workout).Collection(x => x.Exercises).Query()
        .Include(x => x.Exercise).Include(x => x.Sets).LoadAsync();

    return Results.Created($"/api/training/workouts/{workout.Id}", ToWorkoutDto(workout));
});

training.MapGet("/runs", async (VeyraDbContext db) =>
{
    var runs = await db.RunningSessions
        .OrderByDescending(x => x.PerformedAtUtc)
        .Take(100)
        .ToListAsync();

    return Results.Ok(runs.Select(ToRunDto));
});

training.MapPost("/runs", async Task<IResult> (CreateRunningSessionRequest request, VeyraDbContext db) =>
{
    if (request.DistanceKm <= 0 || request.DurationSeconds <= 0)
        return Results.ValidationProblem(new Dictionary<string, string[]>
        {
            ["run"] = ["Distance and duration must be greater than zero."]
        });

    var run = new RunningSession
    {
        PerformedAtUtc = request.PerformedAtUtc.Kind == DateTimeKind.Utc
            ? request.PerformedAtUtc
            : DateTime.SpecifyKind(request.PerformedAtUtc, DateTimeKind.Utc),
        DistanceKm = request.DistanceKm,
        DurationSeconds = request.DurationSeconds,
        AverageHeartRate = request.AverageHeartRate,
        Notes = request.Notes
    };

    db.RunningSessions.Add(run);
    await db.SaveChangesAsync();

    return Results.Created($"/api/training/runs/{run.Id}", ToRunDto(run));
});

app.Run();

static WorkoutDto ToWorkoutDto(Workout workout) =>
    new(
        workout.Id,
        workout.Name,
        workout.PerformedAtUtc,
        workout.Notes,
        workout.DurationMinutes,
        workout.Exercises.Sum(x => x.Sets.Count),
        workout.Exercises.OrderBy(x => x.SortOrder).Select(x =>
            new WorkoutExerciseDto(
                x.ExerciseId,
                x.Exercise.Name,
                x.Exercise.MuscleGroup,
                x.Sets.OrderBy(s => s.SetNumber)
                    .Select(s => new WorkoutSetDto(s.SetNumber, s.Reps, s.WeightKg))
                    .ToList()
            )).ToList()
    );

static RunningSessionDto ToRunDto(RunningSession run) =>
    new(
        run.Id,
        run.PerformedAtUtc,
        run.DistanceKm,
        run.DurationSeconds,
        run.PaceSecondsPerKm,
        run.AverageHeartRate,
        run.Notes
    );
