<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Bienvenido a PetCareSanJeronimo</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap');
        body {
            font-family: 'Poppins', sans-serif;
            background: url({{ asset('/images/FondoW.jpg') }});
            background-size: cover;
            margin: 0;
            padding: 20px;
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            overflow-x: hidden;
        }
        .container {
            background-color:rgba(255, 255, 255, 0.6);
            border-radius: 20px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
            padding: 40px;
            max-width: 800px;
            width: 90%;
            text-align: center;
            position: relative;
            overflow: hidden;
        }
        h1 {
            color: #3484A5;
            font-size: 2.5em;
            margin-bottom: 20px;
            position: relative;
        }
        h2 {
            color: #2CA792;
            font-size: 1.8em;
            margin: 30px 0 20px;
        }
        p {
            color: #333;
            font-size: 1.1em;
            margin-bottom: 20px;
            line-height: 1.6;
        }
        .info-box {
            background-color:rgba(255, 255, 255, 0.6);
            border-left: 5px solid #F0C84F;
            padding: 20px;
            margin: 30px 0;
            text-align: left;
            border-radius: 10px;
        }
        .links {
            display: flex;
            justify-content: center;
            gap: 20px;
            margin-top: 30px;
            flex-wrap: wrap;
        }
        .links a {
            display: inline-block;
            padding: 15px 35px;
            text-decoration: none;
            color: #fff;
            background: linear-gradient(45deg, #2CA792, #3484A5);
            border-radius: 50px;
            transition: all 0.3s ease;
            font-weight: 600;
            position: relative;
            overflow: hidden;
        }
        .links a:hover {
            transform: translateY(-3px);
            box-shadow: 0 5px 15px rgba(44, 167, 146, 0.4);
        }
        .pet-image {
            width: 150px;
            height: 150px;
            border-radius: 50%;
            margin: 20px auto;
            display: block;
            border: 5px solid #F0C84F;
            box-shadow: 0 0 20px rgba(240, 200, 79, 0.3);
            transition: transform 0.3s ease;
            object-fit: cover;
        }
        .pet-image:hover {
            transform: scale(1.05);
        }
        .paw-print {
            position: absolute;
            color: #3484A5;
            opacity: 0.1;
            transform: rotate(45deg);
        }
        .paw-print:nth-child(1) { top: 10%; left: 10%; font-size: 2em; }
        .paw-print:nth-child(2) { top: 70%; right: 15%; font-size: 1.5em; }
        .paw-print:nth-child(3) { bottom: 15%; left: 20%; font-size: 1.8em; }
        .highlight {
            color: #2CA792;
            font-weight: 600;
        }
        @media (max-width: 600px) {
            .container {
                padding: 20px;
            }
            h1 {
                font-size: 2em;
            }
            .links a {
                width: 100%;
                margin: 10px 0;
            }
        }
        .btn-manual {
            background-color: #4CAF50;
            color: white;
            padding: 10px 20px;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            margin: 10px;
        }

        .modal {
            display: none;
            position: fixed;
            z-index: 1;
            left: 0;
            top: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0,0,0,0.4);
        }

        .modal-content {
            background-color: #fefefe;
            margin: 5% auto;
            padding: 20px;
            border: 1px solid #888;
            width: 80%;
            max-width: 900px;
        }

        .close {
            color: #aaa;
            float: right;
            font-size: 28px;
            font-weight: bold;
            cursor: pointer;
        }

        .close:hover {
            color: black;
        }

        .pdf-container {
            margin-top: 20px;
        }
    </style>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.3/js/all.min.js"></script>
</head>
<body>
    <div class="container">
        <i class="fas fa-paw paw-print"></i>
        <i class="fas fa-paw paw-print"></i>
        <i class="fas fa-paw paw-print"></i>
        <h1>Registro de Animales de Compañía San Jerónimo</h1>
        <img src="{{ asset('/images/EscudoSJ.png') }}" alt="Escudo San Jerónimo" class="pet-image">
        <p>¡Bienvenido al Registro e Identificación de Animales de Compañía - Unidad de Zoonosis y Tenencia Responsable!</p>

        <div class="info-box">
            <h2>¿Sabías que?</h2>
            <p>Según la <span class="highlight">Ley N° 27596</span> que regula el régimen Jurídico de Canes, en sus artículos 11 y 12, es obligatorio el registro de canes y felinos en tu municipalidad.</p>
            <p><i class="fas fa-heart" style="color: #F0C84F;"></i> <strong>Sé responsable:</strong> Registra a tus gatitos y perritos en la Municipalidad de San Jerónimo.</p>
            <p>Al registrar a tu mascota, contribuyes a:</p>
            <ul>
                <li>Garantizar su bienestar y seguridad</li>
                <li>Facilitar su identificación en caso de pérdida</li>
                <li>Promover una tenencia responsable</li>
                <li>Mantener un control sanitario adecuado</li>
            </ul>
        </div>

        <div class="links">
            <a href="login"><i class="fas fa-sign-in-alt"></i> Iniciar Sesión</a>
            <a href="register"><i class="fas fa-user-plus"></i> Registrarse</a>
        </div>
    </div>

    <!-- Botón para abrir el modal -->
    <div class="manual-button">
        <button id="openManualBtn" class="btn-manual">
            <i class="fas fa-book"></i> Manual de Usuario
        </button>
    </div>

    <!-- Modal -->
    <div id="manualModal" class="modal">
        <div class="modal-content">
            <span class="close">&times;</span>
            <h2>Manual de Usuario</h2>
            <div class="pdf-container">
                <embed src="{{ asset('Manual.pdf') }}" type="application/pdf" width="100%" height="600px">
            </div>
        </div>
    </div>

    <script>
    document.addEventListener('DOMContentLoaded', function() {
        var modal = document.getElementById("manualModal");
        var btn = document.getElementById("openManualBtn");
        var span = document.getElementsByClassName("close")[0];

        btn.onclick = function() {
            modal.style.display = "block";
        }

        span.onclick = function() {
            modal.style.display = "none";
        }

        window.onclick = function(event) {
            if (event.target == modal) {
                modal.style.display = "none";
            }
        }
    });
    </script>
</body>
</html>
