package app.hopechest;

import tools.jackson.databind.ObjectMapper;
import java.io.InputStream;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class ChestSeed implements ApplicationRunner {
  private final FabricRepository fabrics;
  private final PatternRepository patterns;
  private final ProjectRepository projects;
  private final ChestService chest;
  private final ObjectMapper mapper;

  public ChestSeed(
      FabricRepository fabrics,
      PatternRepository patterns,
      ProjectRepository projects,
      ChestService chest,
      ObjectMapper mapper) {
    this.fabrics = fabrics;
    this.patterns = patterns;
    this.projects = projects;
    this.chest = chest;
    this.mapper = mapper;
  }

  @Override
  @Transactional
  public void run(ApplicationArguments args) throws Exception {
    if (fabrics.count() > 0 || patterns.count() > 0 || projects.count() > 0) return;
    try (InputStream input = new ClassPathResource("seed-chest.json").getInputStream()) {
      ChestDto seed = mapper.readValue(input, ChestDto.class);
      int fabricOrder = 0;
      for (FabricDto fabric : seed.fabrics()) {
        chest.createFabric(fabric);
        int order = fabricOrder++;
        fabrics.findById(fabric.id()).ifPresent(entity -> {
          entity.setSortOrder(order);
          fabrics.save(entity);
        });
      }
      int patternOrder = 0;
      for (PatternDto pattern : seed.patterns()) {
        chest.createPattern(pattern);
        int order = patternOrder++;
        patterns.findById(pattern.id()).ifPresent(entity -> {
          entity.setSortOrder(order);
          patterns.save(entity);
        });
      }
      int projectOrder = 0;
      for (ProjectDto project : seed.projects()) {
        chest.createProject(project);
        int order = projectOrder++;
        projects.findById(project.id()).ifPresent(entity -> {
          entity.setSortOrder(order);
          projects.save(entity);
        });
      }
    }
  }
}
