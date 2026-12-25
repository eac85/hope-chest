package app.hopechest;

import java.sql.Connection;
import java.util.List;
import javax.sql.DataSource;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
@Order(0)
public class ChestRowSecurity implements ApplicationRunner {
  private static final List<String> TABLES =
      List.of("fabrics", "fabric_pieces", "patterns", "projects", "canvas_items");

  private final DataSource dataSource;
  private final JdbcTemplate jdbc;

  public ChestRowSecurity(DataSource dataSource, JdbcTemplate jdbc) {
    this.dataSource = dataSource;
    this.jdbc = jdbc;
  }

  @Override
  public void run(ApplicationArguments args) throws Exception {
    try (Connection connection = dataSource.getConnection()) {
      if (!"PostgreSQL".equals(connection.getMetaData().getDatabaseProductName())) return;
    }
    for (String table : TABLES) {
      jdbc.execute("alter table " + table + " enable row level security");
      jdbc.execute("revoke all on table " + table + " from anon, authenticated");
    }
  }
}
