namespace Veyra.Domain.Training;

public sealed class RunningSession
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public DateTime PerformedAtUtc { get; set; } = DateTime.UtcNow;
    public decimal DistanceKm { get; set; }
    public int DurationSeconds { get; set; }
    public int? AverageHeartRate { get; set; }
    public string? Notes { get; set; }

    public decimal PaceSecondsPerKm =>
        DistanceKm <= 0 ? 0 : DurationSeconds / DistanceKm;
}
