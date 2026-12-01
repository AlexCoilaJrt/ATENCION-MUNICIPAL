package com.pe.atencion.areas.service.impl;

import com.pe.atencion.areas.entity.Area;
import com.pe.atencion.areas.repository.AreaRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class CodigoAreaGenerator {

    private final AreaRepository areaRepository;

    public String generarCodigo(Long idAreaPadre, String codigoManual) {
        if (idAreaPadre == null) {
            return validarCodigoRaiz(codigoManual);
        }
        return generarCodigoHija(idAreaPadre);
    }

    private String validarCodigoRaiz(String codigoManual) {
        if (codigoManual == null || codigoManual.trim().isEmpty()) {
            throw new IllegalArgumentException(
                "El código es obligatorio para áreas raíz. Debe proporcionar un código numérico.");
        }

        if (!codigoManual.matches("^[a-zA-Z0-9-]+$")) {
            throw new IllegalArgumentException("El código debe contener solo letras, números o guiones");
        }

        if (areaRepository.existsByNumAreaAndIdAreaPadreIsNull(codigoManual)) {
            throw new IllegalArgumentException(
                "Ya existe un área raíz con el código: " + codigoManual);
        }

        log.info("Código raíz validado: {}", codigoManual);
        return codigoManual;
    }

    /**
     * Genera el código automático para un área hija
     */
    private String generarCodigoHija(Long idAreaPadre) {
        Area padre = areaRepository.findById(idAreaPadre)
            .orElseThrow(() -> new IllegalArgumentException(
                "Área padre no encontrada con ID: " + idAreaPadre));

        String codigoPadre = padre.getNumArea();

        if (codigoPadre == null || codigoPadre.trim().isEmpty()) {
            throw new IllegalArgumentException("El área padre no tiene un código válido");
        }

        List<Area> hermanas = areaRepository.findByIdAreaPadreOrderByNumArea(idAreaPadre);
        int siguienteSecuencial = calcularSiguienteSecuencial(hermanas, codigoPadre);

        // Código: codigoPadre + secuencial de 3 dígitos  (ej: 01 -> 01001)
        String codigoGenerado = String.format("%s%03d", codigoPadre, siguienteSecuencial);

        log.info("Código generado para área hija del área {}: {} -> {}",
            idAreaPadre, codigoPadre, codigoGenerado);

        return codigoGenerado;
    }

    /**
     * Calcula el siguiente número secuencial para una hija
     */
    private int calcularSiguienteSecuencial(List<Area> hermanas, String codigoPadre) {
        if (hermanas.isEmpty()) {
            return 1;
        }

        int maxSecuencial = 0;
        int longitudPadre = codigoPadre.length();

        for (Area hermana : hermanas) {
            String codigoHermana = hermana.getNumArea();
            if (codigoHermana != null && codigoHermana.startsWith(codigoPadre)) {
                try {
                    String secuencialStr = codigoHermana.substring(longitudPadre);
                    if (secuencialStr.length() >= 3) {
                        int secuencial = Integer.parseInt(secuencialStr.substring(0, 3));
                        maxSecuencial = Math.max(maxSecuencial, secuencial);
                    }
                } catch (NumberFormatException | StringIndexOutOfBoundsException e) {
                    log.warn("Código inválido encontrado en área hermana: {}", codigoHermana);
                }
            }
        }

        return maxSecuencial + 1;
    }

    /**
     * Valida que un código tenga el formato correcto según su nivel
     */
    public boolean validarFormatoCodigo(String codigo, Long idAreaPadre) {
        if (codigo == null || codigo.isEmpty()) {
            return false;
        }

        if (!codigo.matches("^[a-zA-Z0-9-]+$")) {
            return false;
        }

        if (idAreaPadre == null) {
            return true;
        }

        Area padre = areaRepository.findById(idAreaPadre).orElse(null);
        if (padre == null || padre.getNumArea() == null) {
            return false;
        }

        int longitudEsperada = padre.getNumArea().length() + 3;
        return codigo.length() == longitudEsperada && codigo.startsWith(padre.getNumArea());
    }
}
