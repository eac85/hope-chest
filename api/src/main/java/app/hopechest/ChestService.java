package app.hopechest;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ChestService {
  private final FabricRepository fabrics;
  private final PatternRepository patterns;
  private final ProjectRepository projects;
  private final CanvasItemRepository canvas;

  public ChestService(
      FabricRepository fabrics,
      PatternRepository patterns,
      ProjectRepository projects,
      CanvasItemRepository canvas) {
    this.fabrics = fabrics;
    this.patterns = patterns;
    this.projects = projects;
    this.canvas = canvas;
  }

  @Transactional(readOnly = true)
  public ChestDto chest() {
    return new ChestDto(
        projects.findAllByOrderBySortOrderAsc().stream().map(this::toProject).toList(),
        patterns.findAllByOrderBySortOrderAsc().stream().map(this::toPattern).toList(),
        fabrics.findAllByOrderBySortOrderAsc().stream().map(this::toFabric).toList(),
        canvas.findAll().stream().map(this::toCanvas).toList());
  }

  @Transactional
  public FabricDto createFabric(FabricDto draft) {
    FabricEntity entity = new FabricEntity();
    entity.setId(idOrNew(draft.id()));
    entity.setSortOrder(nextFabricOrder());
    applyFabric(entity, draft);
    return toFabric(fabrics.save(entity));
  }

  @Transactional
  public FabricDto updateFabric(String id, FabricDto draft) {
    FabricEntity entity = fabrics.findById(id).orElseThrow(() -> missing("fabric"));
    applyFabric(entity, draft);
    return toFabric(fabrics.save(entity));
  }

  @Transactional
  public void deleteFabric(String id) {
    if (!fabrics.existsById(id)) throw missing("fabric");
    for (ProjectEntity project : projects.findByFabricId(id)) {
      project.setFabricId(null);
      projects.save(project);
    }
    canvas.deleteAll(canvas.findByKindAndRefId("fabric", id));
    fabrics.deleteById(id);
  }

  @Transactional
  public PatternDto createPattern(PatternDto draft) {
    PatternEntity entity = new PatternEntity();
    entity.setId(idOrNew(draft.id()));
    entity.setSortOrder(nextPatternOrder());
    applyPattern(entity, draft);
    return toPattern(patterns.save(entity));
  }

  @Transactional
  public PatternDto updatePattern(String id, PatternDto draft) {
    PatternEntity entity = patterns.findById(id).orElseThrow(() -> missing("pattern"));
    applyPattern(entity, draft);
    return toPattern(patterns.save(entity));
  }

  @Transactional
  public ProjectDto createProject(ProjectDto draft) {
    ProjectEntity entity = new ProjectEntity();
    entity.setId(idOrNew(draft.id()));
    entity.setSortOrder(nextProjectOrder());
    applyProject(entity, draft);
    return toProject(projects.save(entity));
  }

  @Transactional
  public ProjectDto updateProject(String id, ProjectDto draft) {
    ProjectEntity entity = projects.findById(id).orElseThrow(() -> missing("project"));
    applyProject(entity, draft);
    return toProject(projects.save(entity));
  }

  @Transactional
  public CanvasItemDto createCanvasItem(CanvasItemDto draft) {
    CanvasItemEntity entity = new CanvasItemEntity();
    entity.setId(idOrNew(draft.id()));
    applyCanvas(entity, draft);
    return toCanvas(canvas.save(entity));
  }

  @Transactional
  public CanvasItemDto updateCanvasItem(String id, CanvasItemDto draft) {
    CanvasItemEntity entity = canvas.findById(id).orElseThrow(() -> missing("canvas item"));
    applyCanvas(entity, draft);
    return toCanvas(canvas.save(entity));
  }

  @Transactional
  public void deleteCanvasItem(String id) {
    if (!canvas.existsById(id)) throw missing("canvas item");
    canvas.deleteById(id);
  }

  private void applyFabric(FabricEntity entity, FabricDto draft) {
    if (draft.name() == null || draft.name().isBlank()) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Fabric name is required");
    }
    DesignDto design = draft.design();
    if (design == null) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Fabric design is required");
    }
    entity.setName(draft.name().trim());
    entity.setKind(kind(draft.kind()));
    entity.setWidthIn(draft.widthIn() > 0 ? draft.widthIn() : 45);
    entity.setPieces(draft.pieces() == null ? new ArrayList<>(List.of(0.0)) : new ArrayList<>(draft.pieces()));
    entity.setMotif(design.motif() == null ? "solid" : design.motif());
    entity.setDesignSize(design.size());
    entity.setGround(design.ground());
    entity.setInk(design.ink());
    entity.setAccent(design.accent());
    entity.setColor(design.ground());
  }

  private void applyPattern(PatternEntity entity, PatternDto draft) {
    if (draft.name() == null || draft.name().isBlank()) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Pattern name is required");
    }
    entity.setName(draft.name().trim());
    entity.setKind(kind(draft.kind()));
    entity.setYardage(draft.yardage());
    entity.setWidthIn(draft.widthIn());
    entity.setFitNotes(draft.fitNotes() == null ? "" : draft.fitNotes());
  }

  private void applyProject(ProjectEntity entity, ProjectDto draft) {
    if (draft.name() == null || draft.name().isBlank()) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Project name is required");
    }
    entity.setName(draft.name().trim());
    entity.setFabricId(blankToNull(draft.fabricId()));
    entity.setPatternId(blankToNull(draft.patternId()));
    entity.setYardsNeeded(draft.yardsNeeded());
    entity.setStage(draft.stage() == null || draft.stage().isBlank() ? "To do" : draft.stage());
    entity.setNextStep(draft.nextStep() == null ? "" : draft.nextStep());
    entity.setStuckReason(draft.stuckReason() == null ? "" : draft.stuckReason());
  }

  private void applyCanvas(CanvasItemEntity entity, CanvasItemDto draft) {
    if (!"fabric".equals(draft.kind()) && !"pattern".equals(draft.kind())) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Canvas item must be a fabric or pattern");
    }
    if (draft.refId() == null || draft.refId().isBlank()) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Canvas item needs a reference");
    }
    entity.setKind(draft.kind());
    entity.setRefId(draft.refId());
    entity.setX(draft.x());
    entity.setY(draft.y());
  }

  private FabricDto toFabric(FabricEntity entity) {
    return new FabricDto(
        entity.getId(),
        entity.getName(),
        entity.getKind(),
        entity.getWidthIn(),
        List.copyOf(entity.getPieces()),
        entity.getColor(),
        new DesignDto(
            entity.getMotif(),
            entity.getDesignSize(),
            entity.getGround(),
            entity.getInk(),
            entity.getAccent()),
        "");
  }

  private PatternDto toPattern(PatternEntity entity) {
    return new PatternDto(
        entity.getId(),
        entity.getName(),
        entity.getKind(),
        entity.getYardage(),
        entity.getWidthIn(),
        entity.getFitNotes());
  }

  private ProjectDto toProject(ProjectEntity entity) {
    return new ProjectDto(
        entity.getId(),
        entity.getName(),
        entity.getFabricId(),
        entity.getPatternId(),
        entity.getYardsNeeded(),
        entity.getStage(),
        entity.getNextStep(),
        entity.getStuckReason());
  }

  private CanvasItemDto toCanvas(CanvasItemEntity entity) {
    return new CanvasItemDto(entity.getId(), entity.getKind(), entity.getRefId(), entity.getX(), entity.getY());
  }

  private int nextFabricOrder() {
    return fabrics.findAllByOrderBySortOrderAsc().stream().mapToInt(FabricEntity::getSortOrder).min().orElse(0) - 1;
  }

  private int nextPatternOrder() {
    return patterns.findAllByOrderBySortOrderAsc().stream().mapToInt(PatternEntity::getSortOrder).min().orElse(0) - 1;
  }

  private int nextProjectOrder() {
    return projects.findAllByOrderBySortOrderAsc().stream().mapToInt(ProjectEntity::getSortOrder).min().orElse(0) - 1;
  }

  private static String idOrNew(String id) {
    return id == null || id.isBlank() ? UUID.randomUUID().toString() : id;
  }

  private static String kind(String kind) {
    return "knit".equals(kind) ? "knit" : "woven";
  }

  private static String blankToNull(String value) {
    return value == null || value.isBlank() ? null : value;
  }

  private static ResponseStatusException missing(String label) {
    return new ResponseStatusException(HttpStatus.NOT_FOUND, "That " + label + " is not in the chest");
  }
}
