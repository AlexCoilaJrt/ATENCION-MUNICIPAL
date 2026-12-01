package com.pe.atencion.campanas.service;

import com.pe.atencion.campanas.entity.Campana;
import java.util.List;

public interface CampanaService {
    List<Campana> listarTodas();
    List<Campana> listarActivas(Long pantallaId);
    Campana guardar(Campana campana, java.util.List<Long> pantallaIds);
    Campana guardarConArchivo(String titulo, String subtitulo, String tipo, Integer duracion, org.springframework.web.multipart.MultipartFile archivo, Boolean isGlobal, java.util.List<Long> pantallaIds) throws java.io.IOException;
    Campana cambiarEstado(Long id, boolean activo);
    void eliminar(Long id);
    void actualizarOrden(java.util.Map<Long, Integer> ordenMap);
}
