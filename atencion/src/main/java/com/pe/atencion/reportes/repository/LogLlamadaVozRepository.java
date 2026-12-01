package com.pe.atencion.reportes.repository;

import com.pe.atencion.reportes.entity.LogLlamadaVoz;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LogLlamadaVozRepository extends JpaRepository<LogLlamadaVoz, Long> {
    
    // Obtener historial de llamados por turno
    List<LogLlamadaVoz> findByTurnoIdOrderByFechaHoraDesc(Long turnoId);
    
    // Obtener historial de llamados por funcionario
    List<LogLlamadaVoz> findByUsuarioIdOrderByFechaHoraDesc(Long usuarioId);

    // Batch: obtener todos los logs para una lista de turnos, ordenado por fecha descendente
    List<LogLlamadaVoz> findByTurnoIdInOrderByFechaHoraDesc(List<Long> turnoIds);
}
