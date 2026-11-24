using Microsoft.EntityFrameworkCore;
using Veyra.Domain.Training;

namespace Veyra.Infrastructure.Persistence;

public sealed class VeyraDbContext(DbContextOptions<VeyraDbContext> options)
    : DbContext(options)
{
    public DbSet<Exercise> Exercises => Set<Exercise>();
    public DbSet<Workout> Workouts => Set<Workout>();
    public DbSet<WorkoutExercise> WorkoutExercises => Set<WorkoutExercise>();
    public DbSet<WorkoutSet> WorkoutSets => Set<WorkoutSet>();
    public DbSet<RunningSession> RunningSessions => Set<RunningSession>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasDefaultSchema("training");

        modelBuilder.Entity<Exercise>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Name).HasMaxLength(120).IsRequired();
            entity.Property(x => x.MuscleGroup).HasMaxLength(80).IsRequired();
            entity.Property(x => x.Equipment).HasMaxLength(80).IsRequired();
            entity.HasIndex(x => x.Name);
        });

        modelBuilder.Entity<Workout>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Name).HasMaxLength(120).IsRequired();
            entity.Property(x => x.Notes).HasMaxLength(1000);
            entity.HasMany(x => x.Exercises)
                .WithOne(x => x.Workout)
                .HasForeignKey(x => x.WorkoutId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<WorkoutExercise>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.HasOne(x => x.Exercise)
                .WithMany()
                .HasForeignKey(x => x.ExerciseId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasMany(x => x.Sets)
                .WithOne(x => x.WorkoutExercise)
                .HasForeignKey(x => x.WorkoutExerciseId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<WorkoutSet>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.WeightKg).HasPrecision(7, 2);
        });

        modelBuilder.Entity<RunningSession>(entity =>
        {
            entity.HasKey(x => x.Id);
            entity.Property(x => x.DistanceKm).HasPrecision(7, 2);
            entity.Property(x => x.Notes).HasMaxLength(1000);
        });
    }
}
