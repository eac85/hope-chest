package app.hopechest;

import java.util.List;

public record FabricDto(
    String id,
    String name,
    String kind,
    double widthIn,
    List<Double> pieces,
    String color,
    DesignDto design,
    String svg) {}
