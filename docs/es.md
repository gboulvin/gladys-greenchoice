# Greenchoice

Tarifas y consumo diario de su contrato de energía Greenchoice variable o dinámico (Países Bajos).

## Instalación

1. En Gladys, abra **Integraciones** y la tienda de integraciones externas.
2. Busque **Greenchoice** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Abra la pestaña **Configuración** e indique su **correo**, su **contraseña** de Mijn Greenchoice, su **número de contrato** y el intervalo de actualización (mínimo 5 minutos, 15 por defecto). Guarde y pulse **Probar la conexión**. El servicio solo funciona en la nube: la integración necesita Internet. Está limitada a los Países Bajos.

## Uso

Tras guardar, el dispositivo del contrato aparece en la pestaña Descubrimiento. Añádalo: expone dos contadores diarios, electricidad (kWh) y gas (m³), con historial. Los precios (electricidad, inyección, gas) se muestran en el widget y en el disparador de escena.

## Escenas y paneles

- **Disparador «Precio modificado»**: se activa cuando cambia una tarifa (cada hora en un contrato dinámico). Filtro por energía (electricidad, inyección, gas); variables: `energy`, `price`, `previous_price`. La primera lectura tras el arranque no activa nada.
- **Disparador «Greenchoice inaccesible»**: una vez por incidencia (contraseña errónea, servicio caído); variable: `reason`.
- **Acción de escena «Actualizar datos de Greenchoice»**: lee la cuenta de inmediato; salidas `electricity_price`, `gas_price` (si el contrato tiene gas) y `dynamic`.
- **Widget «Resumen Greenchoice»**: consumo del día, estado de conexión, tipo de contrato, precios actuales y un botón para actualizar.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad de Gladys](https://community.gladysassistant.com) o abra una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-greenchoice/issues). Gladys guarda su contraseña y nunca se escribe en los registros.
