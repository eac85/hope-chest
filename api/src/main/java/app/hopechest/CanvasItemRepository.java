package app.hopechest;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CanvasItemRepository extends JpaRepository<CanvasItemEntity, String> {
  List<CanvasItemEntity> findByKindAndRefId(String kind, String refId);
}
