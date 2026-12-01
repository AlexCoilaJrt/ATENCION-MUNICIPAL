package com.pe.atencion.turnos.service;

import com.pe.atencion.areas.entity.Area;
import com.pe.atencion.turnos.repository.TurnoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Component
@RequiredArgsConstructor
public class CodigoTicketGenerator {

    private final TurnoRepository turnoRepository;

    public synchronized String generarCodigo(Area area) {
        // 1. Obtener prefijo base (Primeras 3 letras del nombre en MAYUS)
        String nombre = area.getNombre().replaceAll("[^a-zA-Z]", "");
        String basePrefijo = (nombre.length() >= 3) 
                ? nombre.substring(0, 3).toUpperCase() 
                : (nombre.toUpperCase() + "XXX").substring(0, 3);
                
        // 2. Agregar el ID del área para evitar colisiones entre áreas con las mismas iniciales (ej. Secretaría y Sección)
        String prefijo = basePrefijo + area.getIdArea();

        // 3. Obtener correlativo del día
        LocalDateTime inicioDia = LocalDateTime.of(LocalDate.now(), LocalTime.MIN);
        long correlativo = turnoRepository.countByAreaIdAndFechaHoraCreacionAfter(
                area.getIdArea(), inicioDia) + 1;

        // 4. Formato de fecha para unicidad en BD (ej. 1708 para 17 de agosto)
        String diaMes = LocalDate.now().format(java.time.format.DateTimeFormatter.ofPattern("ddMM"));

        // 5. Formatear: SEC5-1708-001
        return String.format("%s-%s-%03d", prefijo, diaMes, correlativo);
    }
}
