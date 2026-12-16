<script>
        // Exibe alertas automaticamente com base nos parâmetros da URL
        const params = new URLSearchParams(window.location.search);
        
        if (params.has('error')) {
            document.getElementById('msg-erro').style.display = 'block';
        }
        if (params.has('logout')) {
            document.getElementById('msg-logout').style.display = 'block';
        }
        if (params.has('cadastrado')) {
            document.getElementById('msg-cadastro').style.display = 'block';
        }
    </script>