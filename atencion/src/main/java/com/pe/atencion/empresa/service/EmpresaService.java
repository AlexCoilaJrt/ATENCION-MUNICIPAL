package com.pe.atencion.empresa.service;

import com.pe.atencion.empresa.dto.EmpresaDTO;
import org.springframework.web.multipart.MultipartFile;

public interface EmpresaService {
    EmpresaDTO obtenerEmpresa();
    EmpresaDTO guardarEmpresa(EmpresaDTO empresaDTO);
    EmpresaDTO actualizarLogos(MultipartFile logo, MultipartFile logotipo);
}
