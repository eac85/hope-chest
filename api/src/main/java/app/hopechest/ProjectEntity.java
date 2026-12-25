package app.hopechest;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "projects")
public class ProjectEntity {
  @Id private String id;

  @Column(nullable = false)
  private String name;

  private String fabricId;
  private String patternId;
  private Double yardsNeeded;

  @Column(nullable = false)
  private String stage;

  @Column(length = 2000)
  private String nextStep;

  @Column(length = 2000)
  private String stuckReason;

  private int sortOrder;

  public String getId() {
    return id;
  }

  public void setId(String id) {
    this.id = id;
  }

  public String getName() {
    return name;
  }

  public void setName(String name) {
    this.name = name;
  }

  public String getFabricId() {
    return fabricId;
  }

  public void setFabricId(String fabricId) {
    this.fabricId = fabricId;
  }

  public String getPatternId() {
    return patternId;
  }

  public void setPatternId(String patternId) {
    this.patternId = patternId;
  }

  public Double getYardsNeeded() {
    return yardsNeeded;
  }

  public void setYardsNeeded(Double yardsNeeded) {
    this.yardsNeeded = yardsNeeded;
  }

  public String getStage() {
    return stage;
  }

  public void setStage(String stage) {
    this.stage = stage;
  }

  public String getNextStep() {
    return nextStep;
  }

  public void setNextStep(String nextStep) {
    this.nextStep = nextStep;
  }

  public String getStuckReason() {
    return stuckReason;
  }

  public void setStuckReason(String stuckReason) {
    this.stuckReason = stuckReason;
  }

  public int getSortOrder() {
    return sortOrder;
  }

  public void setSortOrder(int sortOrder) {
    this.sortOrder = sortOrder;
  }
}
