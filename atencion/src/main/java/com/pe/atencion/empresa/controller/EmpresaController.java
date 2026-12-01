package com.pe.atencion.empresa.controller;

import com.pe.atencion.empresa.dto.EmpresaDTO;
import com.pe.atencion.empresa.service.EmpresaService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/empresa")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class EmpresaController {

    private final EmpresaService empresaService;

    @GetMapping("/publico")
    public ResponseEntity<EmpresaDTO> obtenerEmpresaPublico() {
        return ResponseEntity.ok(empresaService.obtenerEmpresa());
    }

    @GetMapping
    public ResponseEntity<EmpresaDTO> obtenerEmpresa() {
        return ResponseEntity.ok(empresaService.obtenerEmpresa());
    }

    @PostMapping
    public ResponseEntity<EmpresaDTO> guardarEmpresa(@RequestBody EmpresaDTO empresaDTO) {
        return ResponseEntity.ok(empresaService.guardarEmpresa(empresaDTO));
    }

    @PostMapping(value = "/logos", consumes = {"multipart/form-data"})
    public ResponseEntity<EmpresaDTO> actualizarLogos(
            @RequestParam(value = "logo", required = false) MultipartFile logo,
            @RequestParam(value = "logotipo", required = false) MultipartFile logotipo) {
        return ResponseEntity.ok(empresaService.actualizarLogos(logo, logotipo));
    }
}
