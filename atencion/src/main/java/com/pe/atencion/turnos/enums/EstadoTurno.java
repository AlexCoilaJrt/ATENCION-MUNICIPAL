package com.pe.atencion.turnos.enums;

public enum EstadoTurno {
    EN_ESPERA,    // Ticket generado, esperando llamado
    EN_ATENCION,  // Siendo atendido actualmente
    FINALIZADO,   // Atención completada con éxito
    CANCELADO,    // Ciudadano no apareció o desistió
    EN_PAUSA      // Atención suspendida temporalmente
}
