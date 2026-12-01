package com.pe.atencion.config.jwt;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
@RequiredArgsConstructor
@Slf4j
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;
    private final UserDetailsService userDetailsService;

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getServletPath();
        return path.startsWith("/api/usuarios/login")
            || path.equals("/api/pantallas/publico")
            || path.startsWith("/api/pantallas/publico/")
            || path.equals("/api/empresa/publico")
            || path.equals("/api/campanas/activas")
            || path.startsWith("/uploads/")
            || path.equals("/error")
            || (request.getMethod().equals("GET") && path.startsWith("/api/areas/"))
            || (request.getMethod().equals("GET") && path.startsWith("/api/ciudadanos/dni/"))
            || (request.getMethod().equals("POST") && path.equals("/api/ciudadanos/extranjero"))
            || (request.getMethod().equals("POST") && path.equals("/api/turnos"))
            || (request.getMethod().equals("GET") && path.startsWith("/api/turnos/cola/"));
    }

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain) throws ServletException, IOException {

        final String authHeader = request.getHeader("Authorization");

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        try {
            final String jwt = authHeader.substring(7);
            final String userEmail = jwtUtil.extraerUsername(jwt);

            if (userEmail != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                UserDetails userDetails = userDetailsService.loadUserByUsername(userEmail);

                if (jwtUtil.esTokenValido(jwt, userDetails)) {
                    UsernamePasswordAuthenticationToken authToken =
                            new UsernamePasswordAuthenticationToken(
                                    userDetails, null, userDetails.getAuthorities());
                    authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(authToken);
                    log.debug("Usuario autenticado: {}", userEmail);
                } else {
                    log.error("Token JWT inválido para el usuario: {}", userEmail);
                }
            }
        } catch (Exception e) {
            log.error("Token JWT inválido o expirado: {} - Path: {}", e.getMessage(), request.getServletPath());
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json");
            response.getWriter().write("{\"success\":false,\"message\":\"Token inválido o expirado\"}");
            return;
        }

        filterChain.doFilter(request, response);
    }
}
