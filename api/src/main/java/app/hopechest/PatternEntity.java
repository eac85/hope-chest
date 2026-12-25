package app.hopechest;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "patterns")
public class PatternEntity {
  @Id private String id;

  @Column(nullable = false)
  private String name;

  @Column(nullable = false)
  private String kind;

  private double yardage;
  private double widthIn;

  @Column(length = 2000)
  private String fitNotes;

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

  public String getKind() {
    return kind;
  }

  public void setKind(String kind) {
    this.kind = kind;
  }

  public double getYardage() {
    return yardage;
  }

  public void setYardage(double yardage) {
    this.yardage = yardage;
  }

  public double getWidthIn() {
    return widthIn;
  }

  public void setWidthIn(double widthIn) {
    this.widthIn = widthIn;
  }

  public String getFitNotes() {
    return fitNotes;
  }

  public void setFitNotes(String fitNotes) {
    this.fitNotes = fitNotes;
  }

  public int getSortOrder() {
    return sortOrder;
  }

  public void setSortOrder(int sortOrder) {
    this.sortOrder = sortOrder;
  }
}
