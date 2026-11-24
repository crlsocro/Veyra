namespace Veyra.Domain.Training;

public sealed class Exercise
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = string.Empty;
    public string MuscleGroup { get; set; } = string.Empty;
    public string Equipment { get; set; } = string.Empty;
    public bool IsCustom { get; set; }
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
}
