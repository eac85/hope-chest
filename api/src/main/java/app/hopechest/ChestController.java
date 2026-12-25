package app.hopechest;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class ChestController {
  private final ChestService chest;

  public ChestController(ChestService chest) {
    this.chest = chest;
  }

  @GetMapping("/health")
  public String health() {
    return "ok";
  }

  @GetMapping("/chest")
  public ChestDto chest() {
    return chest.chest();
  }

  @PostMapping("/fabrics")
  @ResponseStatus(HttpStatus.CREATED)
  public FabricDto createFabric(@RequestBody FabricDto draft) {
    return chest.createFabric(draft);
  }

  @PutMapping("/fabrics/{id}")
  public FabricDto updateFabric(@PathVariable String id, @RequestBody FabricDto draft) {
    return chest.updateFabric(id, draft);
  }

  @DeleteMapping("/fabrics/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void deleteFabric(@PathVariable String id) {
    chest.deleteFabric(id);
  }

  @PostMapping("/patterns")
  @ResponseStatus(HttpStatus.CREATED)
  public PatternDto createPattern(@RequestBody PatternDto draft) {
    return chest.createPattern(draft);
  }

  @PutMapping("/patterns/{id}")
  public PatternDto updatePattern(@PathVariable String id, @RequestBody PatternDto draft) {
    return chest.updatePattern(id, draft);
  }

  @PostMapping("/projects")
  @ResponseStatus(HttpStatus.CREATED)
  public ProjectDto createProject(@RequestBody ProjectDto draft) {
    return chest.createProject(draft);
  }

  @PutMapping("/projects/{id}")
  public ProjectDto updateProject(@PathVariable String id, @RequestBody ProjectDto draft) {
    return chest.updateProject(id, draft);
  }

  @PostMapping("/canvas")
  @ResponseStatus(HttpStatus.CREATED)
  public CanvasItemDto createCanvasItem(@RequestBody CanvasItemDto draft) {
    return chest.createCanvasItem(draft);
  }

  @PutMapping("/canvas/{id}")
  public CanvasItemDto updateCanvasItem(@PathVariable String id, @RequestBody CanvasItemDto draft) {
    return chest.updateCanvasItem(id, draft);
  }

  @DeleteMapping("/canvas/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void deleteCanvasItem(@PathVariable String id) {
    chest.deleteCanvasItem(id);
  }
}
