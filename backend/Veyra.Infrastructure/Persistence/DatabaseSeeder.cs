using Microsoft.EntityFrameworkCore;
using Veyra.Domain.Training;

namespace Veyra.Infrastructure.Persistence;

public static class DatabaseSeeder
{
    public static async Task SeedAsync(VeyraDbContext db)
    {
        if (await db.Exercises.AnyAsync()) return;

        var exercises = new[]
        {
            new Exercise { Name = "Bench Press", MuscleGroup = "Chest", Equipment = "Barbell" },
            new Exercise { Name = "Incline Dumbbell Press", MuscleGroup = "Chest", Equipment = "Dumbbell" },
            new Exercise { Name = "Squat", MuscleGroup = "Legs", Equipment = "Barbell" },
            new Exercise { Name = "Deadlift", MuscleGroup = "Back", Equipment = "Barbell" },
            new Exercise { Name = "Lat Pulldown", MuscleGroup = "Back", Equipment = "Cable" },
            new Exercise { Name = "Seated Row", MuscleGroup = "Back", Equipment = "Cable" },
            new Exercise { Name = "Shoulder Press", MuscleGroup = "Shoulders", Equipment = "Dumbbell" },
            new Exercise { Name = "Lateral Raise", MuscleGroup = "Shoulders", Equipment = "Dumbbell" },
            new Exercise { Name = "Bicep Curl", MuscleGroup = "Arms", Equipment = "Dumbbell" },
            new Exercise { Name = "Triceps Pushdown", MuscleGroup = "Arms", Equipment = "Cable" },
            new Exercise { Name = "Leg Press", MuscleGroup = "Legs", Equipment = "Machine" },
            new Exercise { Name = "Romanian Deadlift", MuscleGroup = "Legs", Equipment = "Barbell" }
        };

        db.Exercises.AddRange(exercises);
        await db.SaveChangesAsync();
    }
}
