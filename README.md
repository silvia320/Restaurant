# Sistema de Gestion de Restaurantes

Aplicacion web para gestionar el menu, los clientes y las ordenes de un restaurante. Incluye un reporte del menu listo para imprimir.

## Tecnologias

- Backend: .NET 10, Entity Framework Core, PostgreSQL y FluentValidation
- Frontend: Angular 20, Angular Material y jsPDF

## Tablas

| Tabla | Campos |
|-------|--------|
| menus | menu_id, nombre, descripcion, precio, disponible |
| clientes | cliente_id, nombre, apellido, email, telefono |
| ordenes | orden_id, cliente_id, fecha, estado, total |
| orden_detalle | orden_detalle_id, orden_id, menu_id, cantidad, precio_unitario, subtotal |

El subtotal de cada linea y el total de la orden se calculan automaticamente al guardar.

## Capturas

### Menus

![Menus](img/1.png)

### Clientes

![Clientes](img/2.png)

### Ordenes

![Ordenes](img/3.png)

### Menu impreso

![Menu impreso](img/4.png)

## Requisitos

- .NET SDK 10
- Node.js 20 o superior
- PostgreSQL

## Ejecucion

1. Ajusta la clave de PostgreSQL en `src/Restaurante/appsettings.json`.

2. Inicia el backend. Crea la base de datos, las tablas y los datos de ejemplo:

```
cd src/Restaurante
dotnet run
```

3. Inicia el frontend:

```
cd Frontend
npm install
npm start
```

4. Abre http://localhost:4200

## Menu impreso

En la pantalla de Menus:

- Imprimir menu: abre la carta en PDF lista para imprimir
- Descargar PDF: guarda la carta en el equipo

Solo aparecen los platos marcados como disponibles. Los datos del restaurante se cambian en `Frontend/src/app/pdf/menu-pdf.builder.ts`, en la constante `RESTAURANTE`.

## Estructura

```
Restaurante
├── Database
│   └── restaurante.sql
├── Frontend
├── img
│   ├── menus.png
│   ├── clientes.png
│   ├── ordenes.png
│   └── menu-impreso.png
├── src
│   └── Restaurante
└── README.md
```

