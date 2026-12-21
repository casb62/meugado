package com.casb.meugado.controller;

import com.casb.meugado.dto.VacinaRequestDTO;
import com.casb.meugado.dto.VacinaResponseDTO;
import com.casb.meugado.service.VacinaService;
import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/vacinas")
@CrossOrigin(origins = "*")
public class VacinaController {

    @Autowired
    private VacinaService vacinaService;

    @GetMapping
    public ResponseEntity<List<VacinaResponseDTO>> listar(@RequestParam(required = false) Long fazendaId) {
        if (fazendaId != null) {
            return ResponseEntity.ok(vacinaService.listarPorFazenda(fazendaId));
        }
        return ResponseEntity.ok(vacinaService.listarTodas());
    }

    @GetMapping("/{id}")
    public ResponseEntity<VacinaResponseDTO> buscarPorId(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(vacinaService.buscarPorId(id));
        } catch (EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping
    public ResponseEntity<?> criar(@Valid @RequestBody VacinaRequestDTO dto) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED).body(vacinaService.criar(dto));
        } catch (IllegalArgumentException | EntityNotFoundException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> atualizar(@PathVariable Long id, @Valid @RequestBody VacinaRequestDTO dto) {
        try {
            return ResponseEntity.ok(vacinaService.atualizar(id, dto));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletar(@PathVariable Long id) {
        try {
            vacinaService.deletar(id);
            return ResponseEntity.noContent().build();
        } catch (EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
