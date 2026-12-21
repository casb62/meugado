package com.casb.meugado.controller;

import com.casb.meugado.dto.AnimalBaixaDTO;
import com.casb.meugado.dto.AnimalRequestDTO;
import com.casb.meugado.dto.AnimalResponseDTO;
import com.casb.meugado.service.AnimalService;
import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/animais")
@CrossOrigin(origins = "*")
public class AnimalController {

    @Autowired
    private AnimalService animalService;

    @GetMapping
    public ResponseEntity<List<AnimalResponseDTO>> listar(@RequestParam(required = false) Long fazendaId) {
        if (fazendaId != null) {
            return ResponseEntity.ok(animalService.listarPorFazenda(fazendaId));
        }
        return ResponseEntity.ok(animalService.listarTodos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<AnimalResponseDTO> buscarPorId(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(animalService.buscarPorId(id));
        } catch (EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping
    public ResponseEntity<?> criar(@Valid @RequestBody AnimalRequestDTO dto) {
        try {
            AnimalResponseDTO criado = animalService.criar(dto);
            return ResponseEntity.status(HttpStatus.CREATED).body(criado);
        } catch (IllegalArgumentException | EntityNotFoundException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> atualizar(
            @PathVariable Long id,
            @Valid @RequestBody AnimalRequestDTO dto) {
        try {
            return ResponseEntity.ok(animalService.atualizar(id, dto));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PatchMapping("/{id}/baixa")
    public ResponseEntity<?> registrarBaixa(
            @PathVariable Long id,
            @Valid @RequestBody AnimalBaixaDTO dto) {
        try {
            return ResponseEntity.ok(animalService.registrarBaixa(id, dto));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        }
    }
}