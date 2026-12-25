package app.hopechest;

import java.util.List;

public record ChestDto(
    List<ProjectDto> projects,
    List<PatternDto> patterns,
    List<FabricDto> fabrics,
    List<CanvasItemDto> canvas) {}
