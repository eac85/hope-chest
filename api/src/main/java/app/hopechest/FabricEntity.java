package app.hopechest;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "fabrics")
public class FabricEntity {
  @Id private String id;

  @Column(nullable = false)
  private String name;

  @Column(nullable = false)
  private String kind;

  private double widthIn;

  @ElementCollection(fetch = FetchType.EAGER)
  @CollectionTable(name = "fabric_pieces", joinColumns = @JoinColumn(name = "fabric_id"))
  @OrderColumn(name = "piece_order")
  @Column(name = "yards", nullable = false)
  private List<Double> pieces = new ArrayList<>();

  private String color;
  private String motif;
  private int designSize;
  private String ground;
  private String ink;
  private String accent;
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

  public double getWidthIn() {
    return widthIn;
  }

  public void setWidthIn(double widthIn) {
    this.widthIn = widthIn;
  }

  public List<Double> getPieces() {
    return pieces;
  }

  public void setPieces(List<Double> pieces) {
    this.pieces = pieces;
  }

  public String getColor() {
    return color;
  }

  public void setColor(String color) {
    this.color = color;
  }

  public String getMotif() {
    return motif;
  }

  public void setMotif(String motif) {
    this.motif = motif;
  }

  public int getDesignSize() {
    return designSize;
  }

  public void setDesignSize(int designSize) {
    this.designSize = designSize;
  }

  public String getGround() {
    return ground;
  }

  public void setGround(String ground) {
    this.ground = ground;
  }

  public String getInk() {
    return ink;
  }

  public void setInk(String ink) {
    this.ink = ink;
  }

  public String getAccent() {
    return accent;
  }

  public void setAccent(String accent) {
    this.accent = accent;
  }

  public int getSortOrder() {
    return sortOrder;
  }

  public void setSortOrder(int sortOrder) {
    this.sortOrder = sortOrder;
  }
}
