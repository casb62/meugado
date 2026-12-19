package com.casb.meugado.controller;

import com.casb.meugado.dto.PiqueteRequestDTO;
import com.casb.meugado.dto.PiqueteResponseDTO;
import com.casb.meugado.service.PiqueteService;
import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/piquetes")
@CrossOrigin(origins = "*")
public class PiqueteController {
	
	@Autowired
    private PiqueteService piqueteService;

    @GetMapping
    public ResponseEntity<List<PiqueteResponseDTO>> listar(@RequestParam(required = false) Long fazendaId) {
        if (fazendaId != null) {
            return ResponseEntity.ok(piqueteService.listarPorFazenda(fazendaId));
        }
        return ResponseEntity.ok(piqueteService.listarTodos());
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<PiqueteResponseDTO> buscarPorId(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(piqueteService.buscarPorId(id));
        } catch (EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @PostMapping
    public ResponseEntity<?> criar(@Valid @RequestBody PiqueteRequestDTO dto) {
        try {
            PiqueteResponseDTO criado = piqueteService.criar(dto);
            return ResponseEntity.status(HttpStatus.CREATED).body(criado);
        } catch (IllegalArgumentException | EntityNotFoundException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<?> atualizar(
            @PathVariable Long id,
            @Valid @RequestBody PiqueteRequestDTO dto) {
        try {
            return ResponseEntity.ok(piqueteService.atualizar(id, dto));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        try {
            piqueteService.deletar(id);
            return ResponseEntity.noContent().build();
        } catch (EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        }
    }
}