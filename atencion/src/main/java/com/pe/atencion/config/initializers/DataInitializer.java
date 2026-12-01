package com.pe.atencion.config.initializers;

import com.pe.atencion.areas.entity.Area;
import com.pe.atencion.areas.repository.AreaRepository;
import com.pe.atencion.shared.enums.UserRole;
import com.pe.atencion.usuarios.entity.Usuario;
import com.pe.atencion.usuarios.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;
    private final AreaRepository areaRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        
        // 1. Inicializar Áreas y Subáreas Jerárquicas
        if (areaRepository.count() == 0) {
            log.info("Iniciando creación de áreas y subáreas jerárquicas...");
            
            // PADRE: GERENCIA MUNICIPAL
            Area gerenciaMunicipal = createArea("GERENCIA MUNICIPAL", "G-01", "GERENCIA", "Dirección estratégica y administrativa de la municipalidad.");
            gerenciaMunicipal = areaRepository.save(gerenciaMunicipal);
            
            areaRepository.save(createChildArea("SECRETARÍA GENERAL", "SG-01", "SECRETARIA", "Gestión de documentos, actas y atención de trámites oficiales.", gerenciaMunicipal.getIdArea()));
            areaRepository.save(createChildArea("RELACIONES PÚBLICAS", "RP-01", "OFICINA", "Comunicación institucional y atención a medios de prensa.", gerenciaMunicipal.getIdArea()));

            // PADRE: GERENCIA DE TI
            Area gerenciaTI = createArea("GERENCIA DE TECNOLOGÍAS", "G-02", "GERENCIA", "Innovación tecnológica y transformación digital municipal.");
            gerenciaTI = areaRepository.save(gerenciaTI);

            areaRepository.save(createChildArea("SOPORTE TÉCNICO", "ST-01", "SOPORTE", "Asistencia para equipos, conectividad y redes municipales.", gerenciaTI.getIdArea()));
            areaRepository.save(createChildArea("DESARROLLO DE SISTEMAS", "DS-01", "DESARROLLO", "Creación y mantenimiento de aplicaciones de gestión interna.", gerenciaTI.getIdArea()));

            // PADRE: GERENCIA DE RENTAS
            Area gerenciaRentas = createArea("GERENCIA DE RENTAS", "G-03", "GERENCIA", "Recaudación tributaria y orientación al contribuyente.");
            gerenciaRentas = areaRepository.save(gerenciaRentas);

            areaRepository.save(createChildArea("FISCALIZACIÓN", "F-01", "OFICINA", "Verificación del cumplimiento de normas y arbitrios municipales.", gerenciaRentas.getIdArea()));
            areaRepository.save(createChildArea("CAJA Y PAGOS", "C-01", "CAJA", "Recepción de pagos tributarios y servicios municipales.", gerenciaRentas.getIdArea()));

            log.info("✅ Áreas y Subáreas inicializadas exitosamente.");
        }

        // 2. Crear el primer SUPER_ADMIN
        if (usuarioRepository.count() == 0) {
            log.info("Iniciando creación de usuario administrador por defecto...");
            
            Usuario admin = Usuario.builder()
                    .nombreCompleto("Administrador del Sistema")
                    .email("admin@municipio.pe")
                    .password(passwordEncoder.encode("admin123"))
                    .rol(UserRole.SUPER_ADMIN)
                    .activo(true)
                    .areaId(null)
                    .build();

            usuarioRepository.save(admin);
            log.info("✅ Usuario administrador creado: admin@municipio.pe / admin123");
        }
    }

    private Area createArea(String nombre, String num, String tipo, String descripcion) {
        Area area = new Area();
        area.setNombre(nombre);
        area.setNumArea(num);
        area.setTipo(tipo);
        area.setDescripcion(descripcion);
        area.setNivelJerarquia(1);
        area.setEstado("A");
        return area;
    }

    private Area createChildArea(String nombre, String num, String tipo, String descripcion, Long padereId) {
        Area area = createArea(nombre, num, tipo, descripcion);
        area.setIdAreaPadre(padereId);
        area.setNivelJerarquia(2);
        return area;
    }
}
