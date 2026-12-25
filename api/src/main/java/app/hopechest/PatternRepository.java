package app.hopechest;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PatternRepository extends JpaRepository<PatternEntity, String> {
  List<PatternEntity> findAllByOrderBySortOrderAsc();
}
