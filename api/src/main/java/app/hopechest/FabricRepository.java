package app.hopechest;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FabricRepository extends JpaRepository<FabricEntity, String> {
  List<FabricEntity> findAllByOrderBySortOrderAsc();
}
