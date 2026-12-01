package com.pe.atencion.config;

import com.pe.atencion.usuarios.entity.Usuario;
import com.pe.atencion.usuarios.repository.UsuarioRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class DbChecker implements CommandLineRunner {
    private final UsuarioRepository repo;
    
    @Override
    @Transactional
    public void run(String... args) {
        System.out.println("====== DB CHECKER RUNNING ======");
        repo.findByEmail("gat@gmail.com").ifPresent(u -> {
            System.out.println("Usuario: " + u.getEmail());
            System.out.println("Areas adicionales size: " + (u.getAreasAdicionales() != null ? u.getAreasAdicionales().size() : "null"));
            if (u.getAreasAdicionales() != null) {
                u.getAreasAdicionales().forEach(a -> System.out.println(" - " + a.getNombre()));
            }
        });
        System.out.println("=================================");
    }
}
