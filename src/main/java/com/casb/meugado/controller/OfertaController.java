package com.casb.meugado.controller;

import com.casb.meugado.dto.OfertaRequestDTO;
import com.casb.meugado.dto.OfertaResponseDTO;
import com.casb.meugado.model.enums.StatusOferta;
import com.casb.meugado.service.OfertaService;
import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/ofertas")
@CrossOrigin(origins = "*")
public class OfertaController {

    @Autowired
    private OfertaService ofertaService;

    @GetMapping
    public ResponseEntity<List<OfertaResponseDTO>> listar(@RequestParam(required = false) Boolean apenasAtivas) {
        if (Boolean.TRUE.equals(apenasAtivas)) {
            return ResponseEntity.ok(ofertaService.listarAtivas());
        }
        return ResponseEntity.ok(ofertaService.listarTodas());
    }

    @GetMapping("/{id}")
    public ResponseEntity<OfertaResponseDTO> buscarPorId(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(ofertaService.buscarPorId(id));
        } catch (EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/upload")
    public ResponseEntity<?> uploadFoto(@RequestParam("arquivo") MultipartFile arquivo) {
        if (arquivo.isEmpty()) {
            return ResponseEntity.badRequest().body("Selecione um arquivo de imagem válido.");
        }

        String contentType = arquivo.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            return ResponseEntity.badRequest().body("Apenas arquivos de imagem (JPG, PNG, WEBP) são permitidos.");
        }

        try {
            Path pastaDestino = Paths.get("uploads", "ofertas");
            if (!Files.exists(pastaDestino)) {
                Files.createDirectories(pastaDestino);
            }

            String nomeOriginal = arquivo.getOriginalFilename();
            String extensao = (nomeOriginal != null && nomeOriginal.contains("."))
                    ? nomeOriginal.substring(nomeOriginal.lastIndexOf("."))
                    : ".jpg";

            String nomeArquivoUnico = UUID.randomUUID() + extensao;
            Path caminhoArquivo = pastaDestino.resolve(nomeArquivoUnico);

            Files.copy(arquivo.getInputStream(), caminhoArquivo, StandardCopyOption.REPLACE_EXISTING);

            String urlPublica = "/uploads/ofertas/" + nomeArquivoUnico;
            return ResponseEntity.ok(Map.of("urlImagem", urlPublica));

        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Erro ao salvar a imagem no servidor.");
        }
    }

    @PostMapping
    public ResponseEntity<?> criar(@Valid @RequestBody OfertaRequestDTO dto) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED).body(ofertaService.criar(dto));
        } catch (IllegalArgumentException | EntityNotFoundException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> atualizar(@PathVariable Long id, @Valid @RequestBody OfertaRequestDTO dto) {
        try {
            return ResponseEntity.ok(ofertaService.atualizar(id, dto));
        } catch (EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> alterarStatus(@PathVariable Long id, @RequestParam StatusOferta status) {
        try {
            return ResponseEntity.ok(ofertaService.alterarStatus(id, status));
        } catch (EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        try {
            ofertaService.deletar(id);
            return ResponseEntity.noContent().build();
        } catch (EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        }
    }
}
