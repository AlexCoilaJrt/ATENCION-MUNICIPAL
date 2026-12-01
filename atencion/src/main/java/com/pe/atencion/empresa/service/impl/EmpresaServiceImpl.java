package com.pe.atencion.empresa.service.impl;

import com.pe.atencion.empresa.dto.EmpresaDTO;
import com.pe.atencion.empresa.entity.Empresa;
import com.pe.atencion.empresa.mapper.EmpresaMapper;
import com.pe.atencion.empresa.repository.EmpresaRepository;
import com.pe.atencion.empresa.service.EmpresaService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Base64;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class EmpresaServiceImpl implements EmpresaService {

    private final EmpresaRepository empresaRepository;
    private final EmpresaMapper empresaMapper;

    @Override
    @Transactional(readOnly = true)
    public EmpresaDTO obtenerEmpresa() {
        List<Empresa> empresas = empresaRepository.findAll();
        if (empresas.isEmpty()) {
            return null;
        }
        return empresaMapper.toDto(empresas.get(0));
    }

    @Override
    public EmpresaDTO guardarEmpresa(EmpresaDTO empresaDTO) {
        List<Empresa> empresas = empresaRepository.findAll();
        Empresa empresa;
        if (empresas.isEmpty()) {
            empresa = empresaMapper.toEntity(empresaDTO);
        } else {
            empresa = empresas.get(0);
            empresa.setRuc(empresaDTO.getRuc());
            empresa.setRazonSocial(empresaDTO.getRazonSocial());
            empresa.setDireccion(empresaDTO.getDireccion());
            empresa.setTelefonoSoporte(empresaDTO.getTelefonoSoporte());
            if (empresaDTO.getLogo() != null) {
                empresa.setLogo(empresaDTO.getLogo());
            }
            if (empresaDTO.getLogotipo() != null) {
                empresa.setLogotipo(empresaDTO.getLogotipo());
            }
        }
        return empresaMapper.toDto(empresaRepository.save(empresa));
    }

    @Override
    public EmpresaDTO actualizarLogos(MultipartFile logo, MultipartFile logotipo) {
        List<Empresa> empresas = empresaRepository.findAll();
        Empresa empresa;
        if (empresas.isEmpty()) {
            empresa = Empresa.builder()
                    .ruc("")
                    .razonSocial("")
                    .direccion("")
                    .build();
        } else {
            empresa = empresas.get(0);
        }

        try {
            if (logo != null && !logo.isEmpty()) {
                String base64Logo = "data:" + logo.getContentType() + ";base64," + Base64.getEncoder().encodeToString(logo.getBytes());
                empresa.setLogo(base64Logo);
            }
            if (logotipo != null && !logotipo.isEmpty()) {
                String base64Logotipo = "data:" + logotipo.getContentType() + ";base64," + Base64.getEncoder().encodeToString(logotipo.getBytes());
                empresa.setLogotipo(base64Logotipo);
            }
        } catch (IOException e) {
            throw new RuntimeException("Error al procesar archivos a Base64: " + e.getMessage());
        }

        return empresaMapper.toDto(empresaRepository.save(empresa));
    }
}
