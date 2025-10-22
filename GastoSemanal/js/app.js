let presupuestoUsuario;
let ui;

class Presupuesto {
    constructor(presupuesto) {
        this.presupuesto = presupuesto;
        this.restante = presupuesto;
        this.gastos = [];
    }

    nuevoGasto(gasto) {
        this.gastos = [...this.gastos, gasto];
        this.calcularRestante();
    }

    calcularRestante() {
        const totalGastado = this.gastos.reduce((total, gasto) => total + gasto.cantidad, 0);
        this.restante = this.presupuesto - totalGastado;
    }

    eliminarGasto(id) {
        this.gastos = this.gastos.filter(gasto => gasto.id !== id);
        this.calcularRestante();
    }
}

class InterfazUsuario {
    insertarPresupuesto(cantidad) {
        document.querySelector('#total').textContent = cantidad;
        document.querySelector('#restante').textContent = cantidad;
    }

    imprimirAlerta(mensaje, tipo) {
        const div = document.createElement('div');
        div.classList.add('text-center', 'alert');

        if (tipo === 'error') {
            div.classList.add('alert-danger');
        } else {
            div.classList.add('alert-success');
        }

        div.textContent = mensaje;

        document.querySelector('.contenido primario').insertBefore(div, document.querySelector('#agregar-gasto'));

        setTimeout(() => {
            div.remove();
        }, 3000);
    }

    mostrarGasto(gasto) {
        const { nombre, cantidad, id } = gasto;
        const listado = document.querySelector('#gastos ul');

        const li = document.createElement('li');
        li.className = 'list-group-item d-flex justify-content-between align-items-center';
        li.dataset.id = id;
        li.innerHTML = 
            `${nombre}
            <span class="badge bg-primary rounded-pill">${cantidad}€</span>
            <button class="btn btn-danger btn-sm eliminar">X</button>`;

        listado.appendChild(li);
    }

    actualizarRestante(restante) {
        document.querySelector('#restante').textContent = restante;
        this.comprobarPresupuesto();
    }

    comprobarPresupuesto() {
        const restante = presupuestoUsuario.restante;
        const presupuesto = presupuestoUsuario.presupuesto;
        const restanteElemento = document.querySelector('.restante');

        if (restante <= presupuesto * 0.25) {
            restanteElemento.classList.remove('alert-success', 'alert-warning');
            restanteElemento.classList.add('alert-danger');
        } else if (restante <= presupuesto * 0.5) {
            restanteElemento.classList.remove('alert-success', 'alert-danger');
            restanteElemento.classList.add('alert-warning');
        } else {
            restanteElemento.classList.remove('alert-warning', 'alert-danger');
            restanteElemento.classList.add('alert-success');
        }
    }

    limpiarGastos() {
        const listado = document.querySelector('#gastos ul');
        while (listado.firstChild) {
            listado.removeChild(listado.firstChild);
        }
    }
}

function preguntarPresupuesto() {
    let presupuesto;

    do {
        presupuesto = parseFloat(prompt('¿Cuál es tu presupuesto?'));
    } while (isNaN(presupuesto) || presupuesto <= 0);

    presupuestoUsuario = new Presupuesto(presupuesto);
    ui = new InterfazUsuario();
    ui.insertarPresupuesto(presupuesto);
}

document.addEventListener('DOMContentLoaded', () => {
    preguntarPresupuesto();

    const formulario = document.querySelector('#agregar-gasto');
    formulario.addEventListener('submit', agregarGasto);

    document.querySelector('#gastos').addEventListener('click', eliminarGasto);
});

function agregarGasto() {
    e.preventDefault();

    const nombre = document.querySelector('#gasto').value;
    const cantidad = parseFloat(document.querySelector('#cantidad').value);

    if (nombre === '' || isNaN(cantidad) || cantidad <= 0) {
        ui.imprimirAlerta('Ambos campos son obligatorios', 'error');
        return;
    }

    const gasto = { nombre, cantidad, id: Date.now() };

    presupuestoUsuario.nuevoGasto(gasto);
    ui.mostrarGasto(gasto);
    ui.actualizarRestante(presupuestoUsuario.restante);

    document.querySelector('#agregar-gasto').reset();
}

function eliminarGasto() {
    if (e.target.classList.contains('eliminar')) {
        const id = parseInt(e.target.parentElement.dataset.id);
        presupuestoUsuario.eliminarGasto(id);
        e.target.parentElement.remove();
        ui.actualizarRestante(presupuestoUsuario.restante);
    }
}