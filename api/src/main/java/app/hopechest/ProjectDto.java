package app.hopechest;

public record ProjectDto(
    String id,
    String name,
    String fabricId,
    String patternId,
    Double yardsNeeded,
    String stage,
    String nextStep,
    String stuckReason) {}
