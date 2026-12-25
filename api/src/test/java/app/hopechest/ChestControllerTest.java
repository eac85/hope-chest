package app.hopechest;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class ChestControllerTest {
  @Autowired private MockMvc mvc;

  @Test
  void seedsTheSampleChest() throws Exception {
    mvc.perform(get("/api/chest"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.fabrics", hasSize(9)))
        .andExpect(jsonPath("$.fabrics[0].id").value("navy-linen"))
        .andExpect(jsonPath("$.patterns", hasSize(6)))
        .andExpect(jsonPath("$.projects", hasSize(11)));
  }

  @Test
  void savesAndRemovesAFabric() throws Exception {
    String body =
        """
        {
          "id": "test-linen",
          "name": "Test linen",
          "kind": "woven",
          "widthIn": 45,
          "pieces": [1.5],
          "design": { "motif": "solid", "size": 16, "ground": "#C45A3A", "ink": "#F7F0DF", "accent": "#C99A4E" }
        }
        """;

    mvc.perform(post("/api/fabrics").contentType(MediaType.APPLICATION_JSON).content(body))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.name").value("Test linen"))
        .andExpect(jsonPath("$.design.ground").value("#C45A3A"));

    mvc.perform(
            put("/api/fabrics/test-linen")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body.replace("1.5", "0.75")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.pieces[0]").value(0.75));

    mvc.perform(delete("/api/fabrics/test-linen")).andExpect(status().isNoContent());
    mvc.perform(get("/api/chest")).andExpect(jsonPath("$.fabrics[?(@.id=='test-linen')]").isEmpty());
  }
}
