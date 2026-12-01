package com.pe.atencion.turnos.repository;

import com.pe.atencion.turnos.entity.Turno;
import com.pe.atencion.turnos.enums.EstadoTurno;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

@Repository
public interface TurnoRepository extends JpaRepository<Turno, Long>, JpaSpecificationExecutor<Turno> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT t FROM Turno t WHERE t.area.idArea = :areaId AND t.estado = 'EN_ESPERA' ORDER BY t.fechaHoraCreacion ASC LIMIT 1")
    Optional<Turno> findSiguienteParaAtender(@Param("areaId") Long areaId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT t FROM Turno t WHERE t.area.idArea IN :areaIds AND t.estado = 'EN_ESPERA' ORDER BY t.fechaHoraCreacion ASC LIMIT 1")
    Optional<Turno> findSiguienteParaAtenderEnAreas(@Param("areaIds") List<Long> areaIds);

    // Contar turnos de un área hoy para el correlativo
    @Query("SELECT COUNT(t) FROM Turno t WHERE t.area.idArea = :areaId " +
            "AND t.fechaHoraCreacion >= :inicioDia")
    long countByAreaIdAndFechaHoraCreacionAfter(
            @Param("areaId") Long areaId, 
            @Param("inicioDia") LocalDateTime inicioDia);

    // Obtener cola de espera por área
    List<Turno> findByAreaIdAreaAndEstadoOrderByFechaHoraCreacionAsc(
            Long areaId, EstadoTurno estado);

    // Obtener turno actual siendo atendido por un funcionario (Usando 'id' correcto de Usuario)
    Optional<Turno> findByUsuarioIdAndEstadoIn(
            Long usuarioId, List<EstadoTurno> estados);

    // Buscar por DNI de ciudadano (turnos recientes)
    List<Turno> findByCiudadanoDniOrderByFechaHoraCreacionDesc(String dni);

    // Conteo para estadísticas hoy
    long countByAreaIdAreaAndEstadoAndFechaHoraCreacionAfter(Long areaId, EstadoTurno estado, LocalDateTime inicio);

    long countByAreaIdAreaInAndEstadoAndFechaHoraCreacionAfter(List<Long> areaIds, EstadoTurno estado, LocalDateTime inicio);

    long countByUsuarioIdAndEstadoAndFechaHoraCreacionAfter(
            Long usuarioId, EstadoTurno estado, LocalDateTime inicio);

    @Query("SELECT t FROM Turno t JOIN FETCH t.ciudadano WHERE t.usuario.id = :usuarioId AND t.estado = :estado AND t.fechaHoraCreacion >= :inicio ORDER BY t.fechaHoraCreacion DESC")
    List<Turno> findByUsuarioIdAndEstadoAndFechaHoraCreacionAfterOrderByFechaHoraCreacionDesc(
            @Param("usuarioId") Long usuarioId, @Param("estado") EstadoTurno estado, @Param("inicio") LocalDateTime inicio);

    @Query("SELECT t FROM Turno t JOIN FETCH t.ciudadano WHERE t.usuario.id = :usuarioId AND t.estado = 'FINALIZADO' " +
           "AND (cast(:inicio as timestamp) IS NULL OR t.fechaHoraCreacion >= :inicio) " +
           "AND (cast(:fin as timestamp) IS NULL OR t.fechaHoraCreacion <= :fin) " +
           "ORDER BY t.fechaHoraCreacion DESC")
    List<Turno> findByUsuarioIdAndFechas(
            @Param("usuarioId") Long usuarioId, 
            @Param("inicio") LocalDateTime inicio, 
            @Param("fin") LocalDateTime fin);

    // Obtener cola de espera por área filtrada por fecha
    List<Turno> findByAreaIdAreaAndEstadoAndFechaHoraCreacionAfterOrderByFechaHoraCreacionAsc(
            Long areaId, EstadoTurno estado, LocalDateTime fecha);

    // Obtener cola de espera consolidada para múltiples áreas
    List<Turno> findByAreaIdAreaInAndEstadoAndFechaHoraCreacionAfterOrderByFechaHoraCreacionAsc(
            List<Long> areaIds, EstadoTurno estado, LocalDateTime fecha);

    // Obtener turnos para la pantalla con filtros de área, estado y fecha
    List<Turno> findByAreaIdAreaInAndEstadoInAndFechaHoraCreacionAfter(
            List<Long> areaIds, List<EstadoTurno> estados, LocalDateTime fecha);

    // Obtener turnos globales (cuando no hay áreas vinculadas)
    List<Turno> findByEstadoInAndFechaHoraCreacionAfter(
            List<EstadoTurno> estados, LocalDateTime fecha);
            
    List<Turno> findByEstadoIn(List<EstadoTurno> estados);
    List<Turno> findByAreaIdAreaInAndEstadoIn(List<Long> areaIds, List<EstadoTurno> estados);

    // Search handled dynamically by Specification in Service

    long countByEstado(EstadoTurno estado);

    @Query("SELECT t.area.nombre, COUNT(t) FROM Turno t GROUP BY t.area.nombre")
    List<Object[]> countByArea();

    @Query("SELECT t.usuario.id, t.usuario.nombreCompleto, COUNT(t) " +
           "FROM Turno t WHERE t.usuario IS NOT NULL AND t.estado = 'FINALIZADO' " +
           "GROUP BY t.usuario.id, t.usuario.nombreCompleto")
    List<Object[]> countPorFuncionario();

    @Query(value = "SELECT u.id, u.nombre_completo, COUNT(t.id), " +
           "COALESCE(AVG(EXTRACT(EPOCH FROM (t.hora_fin_atencion - t.hora_inicio_atencion))), 0) " +
           "FROM turnos t JOIN usuarios u ON u.id = t.usuario_id " +
           "WHERE t.usuario_id IS NOT NULL AND t.estado = 'FINALIZADO' " +
           "AND t.hora_inicio_atencion IS NOT NULL AND t.hora_fin_atencion IS NOT NULL " +
           "GROUP BY u.id, u.nombre_completo", nativeQuery = true)
    List<Object[]> rendimientoPorFuncionario();

    @Query("SELECT t FROM Turno t JOIN FETCH t.ciudadano JOIN FETCH t.area " +
           "ORDER BY t.fechaHoraCreacion DESC")
    List<Turno> findUltimosConFetch();

    List<Turno> findTop50ByOrderByFechaHoraCreacionDesc();
}
