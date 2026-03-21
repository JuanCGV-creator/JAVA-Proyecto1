package com.distribucion.controller;

import com.distribucion.dao.ProductoDAO;
import com.distribucion.model.Producto;
import com.google.gson.Gson;
import com.google.gson.JsonObject;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.BufferedReader;
import java.io.IOException;
import java.math.BigDecimal;
import java.sql.SQLException;
import java.util.List;

/**
 * Servlet para manejar las peticiones de la API de Productos.
 */
@WebServlet("/api/productos/*")
public class ProductoServlet extends HttpServlet {
    private ProductoDAO productoDAO;
    private Gson gson;

    @Override
    public void init() throws ServletException {
        productoDAO = new ProductoDAO();
        gson = new Gson();
    }

    // GET: Listar todos o buscar uno por ID
    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        resp.setContentType("application/json");
        resp.setCharacterEncoding("UTF-8");

        String pathInfo = req.getPathInfo();
        try {
            if (pathInfo == null || pathInfo.equals("/")) {
                List<Producto> productos = productoDAO.listar();
                JsonObject jsonOutput = new JsonObject();
                jsonOutput.add("productos", gson.toJsonTree(productos));
                resp.getWriter().write(gson.toJson(jsonOutput));
            } else {
                int id = Integer.parseInt(pathInfo.substring(1));
                Producto p = productoDAO.buscarPorId(id);
                if (p != null) {
                    resp.getWriter().write(gson.toJson(p));
                } else {
                    resp.sendError(HttpServletResponse.SC_NOT_FOUND, "Producto no encontrado");
                }
            }
        } catch (SQLException | NumberFormatException e) {
            resp.sendError(HttpServletResponse.SC_INTERNAL_SERVER_ERROR, e.getMessage());
        }
    }

    // POST: Insertar producto
    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        resp.setContentType("application/json");
        Producto p = gson.fromJson(req.getReader(), Producto.class);
        try {
            if (productoDAO.insertar(p)) {
                resp.setStatus(HttpServletResponse.SC_CREATED);
                resp.getWriter().write("{\"success\": true}");
            } else {
                resp.sendError(HttpServletResponse.SC_BAD_REQUEST, "Error al insertar");
            }
        } catch (SQLException e) {
            resp.sendError(HttpServletResponse.SC_INTERNAL_SERVER_ERROR, e.getMessage());
        }
    }

    // PUT: Actualizar producto
    @Override
    protected void doPut(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        resp.setContentType("application/json");
        String pathInfo = req.getPathInfo();
        if (pathInfo == null || pathInfo.equals("/")) {
            resp.sendError(HttpServletResponse.SC_BAD_REQUEST, "ID de producto requerido");
            return;
        }

        int id = Integer.parseInt(pathInfo.substring(1));
        Producto p = gson.fromJson(req.getReader(), Producto.class);
        p.setIdProducto(id);

        try {
            if (productoDAO.actualizar(p)) {
                resp.getWriter().write("{\"success\": true}");
            } else {
                resp.sendError(HttpServletResponse.SC_NOT_FOUND, "Producto no encontrado para actualizar");
            }
        } catch (SQLException e) {
            resp.sendError(HttpServletResponse.SC_INTERNAL_SERVER_ERROR, e.getMessage());
        }
    }

    // DELETE: Eliminar producto
    @Override
    protected void doDelete(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        resp.setContentType("application/json");
        String pathInfo = req.getPathInfo();
        if (pathInfo == null || pathInfo.equals("/")) {
            resp.sendError(HttpServletResponse.SC_BAD_REQUEST, "ID de producto requerido");
            return;
        }

        try {
            int id = Integer.parseInt(pathInfo.substring(1));
            if (productoDAO.eliminar(id)) {
                resp.getWriter().write("{\"success\": true}");
            } else {
                resp.sendError(HttpServletResponse.SC_NOT_FOUND, "Producto no encontrado");
            }
        } catch (SQLException | NumberFormatException e) {
            resp.sendError(HttpServletResponse.SC_INTERNAL_SERVER_ERROR, e.getMessage());
        }
    }
}
