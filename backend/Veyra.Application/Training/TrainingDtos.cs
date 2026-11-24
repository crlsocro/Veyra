namespace Veyra.Application.Training;

public sealed record ExerciseDto(
    Guid Id,
    string Name,
    string MuscleGroup,
    string Equipment,
    bool IsCustom);

public sealed record CreateExerciseRequest(
    string Name,
    string MuscleGroup,
    string Equipment);

public sealed record WorkoutSetRequest(int Reps, decimal WeightKg);

public sealed record WorkoutExerciseRequest(
    Guid ExerciseId,
    List<WorkoutSetRequest> Sets);

public sealed record CreateWorkoutRequest(
    string Name,
    DateTime PerformedAtUtc,
    string? Notes,
    int DurationMinutes,
    List<WorkoutExerciseRequest> Exercises);

public sealed record WorkoutSetDto(
    int SetNumber,
    int Reps,
    decimal WeightKg);

public sealed record WorkoutExerciseDto(
    Guid ExerciseId,
    string ExerciseName,
    string MuscleGroup,
    List<WorkoutSetDto> Sets);

public sealed record WorkoutDto(
    Guid Id,
    string Name,
    DateTime PerformedAtUtc,
    string? Notes,
    int DurationMinutes,
    int TotalSets,
    List<WorkoutExerciseDto> Exercises);

public sealed record CreateRunningSessionRequest(
    DateTime PerformedAtUtc,
    decimal DistanceKm,
    int DurationSeconds,
    int? AverageHeartRate,
    string? Notes);

public sealed record RunningSessionDto(
    Guid Id,
    DateTime PerformedAtUtc,
    decimal DistanceKm,
    int DurationSeconds,
    decimal PaceSecondsPerKm,
    int? AverageHeartRate,
    string? Notes);

public sealed record TrainingOverviewDto(
    int WorkoutsThisWeek,
    decimal RunningDistanceThisWeekKm,
    int TotalWorkoutMinutesThisWeek,
    int ExerciseCount,
    int TotalWorkouts);
