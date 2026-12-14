package com.casb.meugado.controller;

import com.casb.meugado.dto.FazendaRequestDTO;
import com.casb.meugado.dto.FazendaResponseDTO;
import com.casb.meugado.service.FazendaService;
import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/fazendas")
@CrossOrigin(origins = "*")
public class FazendaController {
	
	@Autowired
    private FazendaService fazendaService;

    @GetMapping
    public ResponseEntity<List<FazendaResponseDTO>> listarTodas() {
        return ResponseEntity.ok(fazendaService.listarTodas());
    }

    @GetMapping("/{id}")
    public ResponseEntity<FazendaResponseDTO> buscarPorId(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(fazendaService.buscarPorId(id));
        } catch (EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @PostMapping
    public ResponseEntity<FazendaResponseDTO> criar(@Valid @RequestBody FazendaRequestDTO dto) {
        FazendaResponseDTO criada = fazendaService.criar(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(criada);
    }

    @PutMapping("/{id}")
    public ResponseEntity<FazendaResponseDTO> atualizar(
            @PathVariable Long id,
            @Valid @RequestBody FazendaRequestDTO dto) {
        try {
            return ResponseEntity.ok(fazendaService.atualizar(id, dto));
        } catch (EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        try {
            fazendaService.deletar(id);
            return ResponseEntity.noContent().build();
        } catch (EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        }
    }
}