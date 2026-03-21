package com.distribucion.dao;

import com.distribucion.config.Conexion;
import com.distribucion.model.Producto;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;

/**
 * DAO para la entidad Producto.
 */
public class ProductoDAO {

    public List<Producto> listar() throws SQLException {
        List<Producto> lista = new ArrayList<>();
        String sql = "SELECT * FROM productos";
        try (Connection conn = Conexion.getConexion();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                lista.add(mapearProducto(rs));
            }
        }
        return lista;
    }

    public Producto buscarPorId(int id) throws SQLException {
        String sql = "SELECT * FROM productos WHERE id_producto = ?";
        try (Connection conn = Conexion.getConexion();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return mapearProducto(rs);
                }
            }
        }
        return null;
    }

    public boolean insertar(Producto p) throws SQLException {
        String sql = "INSERT INTO productos (nombre_producto, descripcion, codigo_producto, categoria, precio, stock, stock_minimo, unidad_medida, estado) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
        try (Connection conn = Conexion.getConexion();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, p.getNombreProducto());
            ps.setString(2, p.getDescripcion());
            ps.setString(3, p.getCodigoProducto());
            ps.setString(4, p.getCategoria());
            ps.setBigDecimal(5, p.getPrecio());
            ps.setInt(6, p.getStock());
            ps.setInt(7, p.getStockMinimo());
            ps.setString(8, p.getUnidadMedida());
            ps.setString(9, p.getEstado());
            return ps.executeUpdate() > 0;
        }
    }

    public boolean actualizar(Producto p) throws SQLException {
        String sql = "UPDATE productos SET nombre_producto=?, descripcion=?, codigo_producto=?, categoria=?, precio=?, stock=?, stock_minimo=?, unidad_medida=?, estado=? WHERE id_producto=?";
        try (Connection conn = Conexion.getConexion();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, p.getNombreProducto());
            ps.setString(2, p.getDescripcion());
            ps.setString(3, p.getCodigoProducto());
            ps.setString(4, p.getCategoria());
            ps.setBigDecimal(5, p.getPrecio());
            ps.setInt(6, p.getStock());
            ps.setInt(7, p.getStockMinimo());
            ps.setString(8, p.getUnidadMedida());
            ps.setString(9, p.getEstado());
            ps.setInt(10, p.getIdProducto());
            return ps.executeUpdate() > 0;
        }
    }

    public boolean eliminar(int id) throws SQLException {
        String sql = "DELETE FROM productos WHERE id_producto = ?";
        try (Connection conn = Conexion.getConexion();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, id);
            return ps.executeUpdate() > 0;
        }
    }

    private Producto mapearProducto(ResultSet rs) throws SQLException {
        Producto p = new Producto();
        p.setIdProducto(rs.getInt("id_producto"));
        p.setNombreProducto(rs.getString("nombre_producto"));
        p.setDescripcion(rs.getString("descripcion"));
        p.setCodigoProducto(rs.getString("codigo_producto"));
        p.setCategoria(rs.getString("categoria"));
        p.setPrecio(rs.getBigDecimal("precio"));
        p.setStock(rs.getInt("stock"));
        p.setStockMinimo(rs.getInt("stock_minimo"));
        p.setUnidadMedida(rs.getString("unidad_medida"));
        p.setEstado(rs.getString("estado"));
        return p;
    }
}
