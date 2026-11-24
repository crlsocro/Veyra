using Veyra.Domain.Training;
using Xunit;

namespace Veyra.Tests;

public class RunningSessionTests
{
    [Fact]
    public void Pace_IsDurationDividedByDistance()
    {
        var run = new RunningSession
        {
            DistanceKm = 5,
            DurationSeconds = 1500
        };

        Assert.Equal(300, run.PaceSecondsPerKm);
    }

    [Fact]
    public void Pace_IsZero_WhenDistanceIsZero()
    {
        var run = new RunningSession
        {
            DistanceKm = 0,
            DurationSeconds = 100
        };

        Assert.Equal(0, run.PaceSecondsPerKm);
    }
}
