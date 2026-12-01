package com.pe.atencion.campanas.service.impl;

import com.pe.atencion.campanas.entity.Campana;
import com.pe.atencion.campanas.repository.CampanaRepository;
import com.pe.atencion.campanas.service.CampanaService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Transactional
public class CampanaServiceImpl implements CampanaService {

    private final CampanaRepository campanaRepository;
    private final com.pe.atencion.pantallas.repository.PantallaTVRepository pantallaRepository;

    @Value("${app.base-url}")
    private String baseUrl;

    private static final Set<String> TIPOS_PERMITIDOS = Set.of(
        "video/mp4", "video/mpeg", "video/quicktime", "video/x-msvideo",
        "video/webm", "video/x-matroska",
        "image/jpeg", "image/png", "image/webp", "image/gif"
    );

    private static final Set<String> EXTENSIONES_PERMITIDAS = Set.of(
        "mp4", "mpeg", "mpg", "mov", "avi", "webm", "mkv",
        "jpg", "jpeg", "png", "webp", "gif"
    );

    @Override
    @Transactional(readOnly = true)
    public List<Campana> listarTodas() {
        return campanaRepository.findAllWithPantallas();
    }

    private boolean estaEnHorario(com.pe.atencion.pantallas.entity.PantallaTV pantalla) {
        String horaInicio = pantalla.getHoraInicio();
        String horaFin = pantalla.getHoraFin();
        if (horaInicio == null || horaFin == null) return true;
        try {
            java.time.LocalTime ahora = java.time.LocalTime.now();
            java.time.LocalTime inicio = java.time.LocalTime.parse(horaInicio);
            java.time.LocalTime fin = java.time.LocalTime.parse(horaFin);
            return !ahora.isBefore(inicio) && !ahora.isAfter(fin);
        } catch (Exception e) {
            return true;
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<Campana> listarActivas(Long pantallaId) {
        if (pantallaId != null && pantallaId > 0) {
            java.util.Optional<com.pe.atencion.pantallas.entity.PantallaTV> pantallaOpt = pantallaRepository.findById(pantallaId);
            if (pantallaOpt.isPresent()) {
                com.pe.atencion.pantallas.entity.PantallaTV pantalla = pantallaOpt.get();
                if (Boolean.TRUE.equals(pantalla.getCampanasPausadas())) {
                    return java.util.Collections.emptyList();
                }
                if (!estaEnHorario(pantalla)) {
                    return java.util.Collections.emptyList();
                }
                if (pantalla.getCampanaForzadaId() != null) {
                    Long forzadaId = pantalla.getCampanaForzadaId();
                    java.util.Optional<Campana> campanaForzada = campanaRepository.findByIdWithPantallas(forzadaId);
                    if (campanaForzada.isPresent() && Boolean.TRUE.equals(campanaForzada.get().getActivo())) {
                        return java.util.List.of(campanaForzada.get());
                    }
                }
            }
            java.util.List<Campana> globales = campanaRepository.findByActivoTrueGlobal();
            java.util.List<Campana> porPantalla = campanaRepository.findByActivoTrueAndPantallaId(pantallaId);
            java.util.Set<Long> ids = new java.util.HashSet<>();
            java.util.List<Campana> resultado = new java.util.ArrayList<>();
            for (Campana c : globales) {
                if (ids.add(c.getId())) resultado.add(c);
            }
            for (Campana c : porPantalla) {
                if (ids.add(c.getId())) resultado.add(c);
            }
            return resultado;
        }
        return campanaRepository.findByActivoTrue();
    }

    @Override
    public Campana guardarConArchivo(String titulo, String subtitulo, String tipo, Integer duracion, MultipartFile archivo, Boolean isGlobal, List<Long> pantallaIds) throws java.io.IOException {
        String contentType = archivo.getContentType();
        String originalFilename = archivo.getOriginalFilename();
        String extension = "";
        if (originalFilename != null && originalFilename.contains(".")) {
            extension = originalFilename.substring(originalFilename.lastIndexOf(".") + 1).toLowerCase();
        }

        if (contentType == null || (!TIPOS_PERMITIDOS.contains(contentType) && !EXTENSIONES_PERMITIDAS.contains(extension))) {
            throw new IllegalArgumentException("Tipo de archivo no permitido: " + contentType + " (" + originalFilename + "). Solo se aceptan MP4, JPG, PNG y otros formatos de video/imagen.");
        }

        String rootDir = System.getProperty("user.dir");
        java.nio.file.Path uploadPath = java.nio.file.Paths.get(rootDir, "uploads");
        
        if (!java.nio.file.Files.exists(uploadPath)) {
            java.nio.file.Files.createDirectories(uploadPath);
        }

        String fileName = System.currentTimeMillis() + "_" + originalFilename.replaceAll("\\s+", "_");
        java.nio.file.Path path = uploadPath.resolve(fileName);
        
        archivo.transferTo(path.toFile());

        String baseUrlLimpia = baseUrl.endsWith("/") ? baseUrl.substring(0, baseUrl.length() - 1) : baseUrl;

        Campana campana = Campana.builder()
                .titulo(titulo)
                .subtitulo(subtitulo)
                .tipo(tipo)
                .duracion(duracion != null ? duracion : 30)
                .url(baseUrlLimpia + "/uploads/" + fileName)
                .isGlobal(isGlobal != null ? isGlobal : (pantallaIds == null || pantallaIds.isEmpty()))
                .activo(true)
                .build();

        if (pantallaIds != null && !pantallaIds.isEmpty()) {
            campana.setIsGlobal(false);
            campana.setPantallas(pantallaRepository.findAllById(pantallaIds));
        }

        return campanaRepository.save(campana);
    }

    @Override
    public Campana guardar(Campana campana, List<Long> pantallaIds) {
        if (campana.getDuracion() == null) {
            campana.setDuracion(30);
        }
        
        if (pantallaIds != null && !pantallaIds.isEmpty()) {
            campana.setIsGlobal(false);
            campana.setPantallas(pantallaRepository.findAllById(pantallaIds));
        } else if (campana.getIsGlobal() == null) {
            campana.setIsGlobal(true);
        }

        return campanaRepository.save(campana);
    }

    @Override
    @org.springframework.transaction.annotation.Transactional
    public Campana cambiarEstado(Long id, boolean activo) {
        Campana campana = campanaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Campaña no encontrada con id: " + id));
        campana.setActivo(activo);
        return campanaRepository.save(campana);
    }

    @Override
    @org.springframework.transaction.annotation.Transactional
    public void actualizarOrden(java.util.Map<Long, Integer> ordenMap) {
        ordenMap.forEach((id, orden) -> {
            campanaRepository.findById(id).ifPresent(c -> {
                c.setOrden(orden);
                campanaRepository.save(c);
            });
        });
    }

    @Override
    public void eliminar(Long id) {
        campanaRepository.findById(id).ifPresent(c -> {
            if (c.getUrl() != null && c.getUrl().contains("/uploads/")) {
                try {
                    String fileName = c.getUrl().substring(c.getUrl().lastIndexOf("/") + 1);
                    String rootDir = System.getProperty("user.dir");
                    java.nio.file.Path filePath = java.nio.file.Paths.get(rootDir, "uploads", fileName);
                    java.nio.file.Files.deleteIfExists(filePath);
                } catch (Exception e) {
                    System.err.println("No se pudo borrar el archivo físico: " + e.getMessage());
                }
            }
            campanaRepository.deleteById(id);
        });
    }
}
