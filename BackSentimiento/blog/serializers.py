from rest_framework import serializers
from django.contrib.auth.hashers import make_password
from .models import Usuario, Categoria

from .models import Usuario, Categoria, Publicacion, Comentario, Reaccion, Guardado, Conversacion, Mensaje, Notificacion

class CategoriaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Categoria
        fields = '__all__'

class PublicacionSerializer(serializers.ModelSerializer):
    nombre_usuario = serializers.SerializerMethodField()
    foto_perfil = serializers.SerializerMethodField()
    username = serializers.SerializerMethodField()
    usuario_activo = serializers.SerializerMethodField()
    nombre_categoria = serializers.CharField(source='id_categoria.nombre_categoria', read_only=True)
    comentarios_count = serializers.SerializerMethodField()
    reacciones_resumen = serializers.SerializerMethodField()
    reacciones_detalle = serializers.SerializerMethodField()
    mi_reaccion = serializers.SerializerMethodField()
    mi_guardado = serializers.SerializerMethodField()
    id_guardado = serializers.SerializerMethodField()

    class Meta:
        model = Publicacion
        fields = '__all__'

    def get_usuario_activo(self, obj):
        if not obj.id_usuario:
            return False
        return bool(obj.id_usuario.activo)


    def get_foto_perfil(self, obj):
        if obj.visibilidad == 'ANONIMO':
            return None
        if obj.id_usuario and not obj.id_usuario.activo:
            return None
        return obj.id_usuario.foto_perfil if obj.id_usuario else None

    def get_username(self, obj):
        if obj.visibilidad == 'ANONIMO':
            return None
        if obj.id_usuario and not obj.id_usuario.activo:
            return None
        return obj.id_usuario.username if obj.id_usuario else None

    def get_nombre_usuario(self, obj):
        if obj.visibilidad == 'ANONIMO':
            return 'Usuario anónimo'
        if obj.id_usuario:
            if not obj.id_usuario.activo:
                return 'Usuario eliminado'
            return obj.id_usuario.nombre or obj.id_usuario.username
        return 'Usuario eliminado'

    def get_comentarios_count(self, obj):
        return obj.comentario_set.count() if hasattr(obj, 'comentario_set') else 0

    def get_reacciones_resumen(self, obj):
        if not hasattr(obj, 'reaccion_set'):
            return {}
        reacciones = obj.reaccion_set.filter(id_usuario__activo=True)
        from collections import Counter
        conteo = Counter(r.tipo_reaccion for r in reacciones)
        return dict(conteo)

    def get_reacciones_detalle(self, obj):
        """Retorna un dict con la lista de nombres de usuario por tipo de reacción."""
        if not hasattr(obj, 'reaccion_set'):
            return {}
        resultado = {}
        for reaccion in obj.reaccion_set.filter(id_usuario__activo=True).select_related('id_usuario'):
            tipo = reaccion.tipo_reaccion
            nombre = reaccion.id_usuario.nombre if reaccion.id_usuario else 'Usuario'
            if tipo not in resultado:
                resultado[tipo] = []
            resultado[tipo].append(nombre)
        return resultado

    def get_mi_reaccion(self, obj):
        """Retorna el tipo de reacción del usuario actual, o None si no ha reaccionado."""
        request = self.context.get('request')
        id_usuario = None
        if request:
            id_usuario = request.query_params.get('id_usuario')
        if not id_usuario:
            return None
        try:
            reaccion = obj.reaccion_set.get(id_usuario=id_usuario)
            return reaccion.tipo_reaccion
        except:
            return None

    def get_guardado_usuario(self, obj):
        request = self.context.get('request')
        id_usuario = None
        if request:
            id_usuario = request.query_params.get('id_usuario')
        if not id_usuario:
            return None
        try:
            return obj.guardado_set.get(id_usuario=id_usuario)
        except:
            return None

    def get_mi_guardado(self, obj):
        return self.get_guardado_usuario(obj) is not None

    def get_id_guardado(self, obj):
        guardado = self.get_guardado_usuario(obj)
        return guardado.id_guardado if guardado else None


class UsuarioSerializer(serializers.ModelSerializer):
    class Meta:
        model = Usuario
        fields = '__all__'
        extra_kwargs = {
            'password': {'write_only': True} # Para no devolver la contraseña en las respuestas GET
        }

    def create(self, validated_data):
        # Encriptar la contraseña antes de guardar el usuario
        if 'password' in validated_data:
            validated_data['password'] = make_password(validated_data['password'])
        return super().create(validated_data)

    def update(self, instance, validated_data):
        # Si se actualiza la contraseña, encriptarla nuevamente
        if 'password' in validated_data:
            validated_data['password'] = make_password(validated_data['password'])
        return super().update(instance, validated_data)

class ComentarioSerializer(serializers.ModelSerializer):
    nombre_usuario = serializers.SerializerMethodField()
    foto_perfil = serializers.SerializerMethodField()
    usuario_activo = serializers.SerializerMethodField()
    nombre_publicacion = serializers.CharField(source='id_publicacion.titulo', read_only=True)

    class Meta:
        model = Comentario
        fields = '__all__'

    def get_usuario_activo(self, obj):
        if not obj.id_usuario:
            return False
        return bool(obj.id_usuario.activo)


    def get_nombre_usuario(self, obj):
        if obj.visibilidad == 'ANONIMO':
            return "Usuario Anónimo"
        if obj.id_usuario:
            if not obj.id_usuario.activo:
                return "Usuario eliminado"
            return obj.id_usuario.nombre or obj.id_usuario.username
        return "Usuario eliminado"

    def get_foto_perfil(self, obj):
        if obj.visibilidad == 'ANONIMO':
            return None
        if obj.id_usuario and not obj.id_usuario.activo:
            return None
        return obj.id_usuario.foto_perfil if obj.id_usuario else None

class ReaccionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Reaccion
        fields = '__all__'

class GuardadoSerializer(serializers.ModelSerializer):
    publicacion = PublicacionSerializer(source='id_publicacion', read_only=True)
    
    class Meta:
        model = Guardado
        fields = '__all__'

class ConversacionSerializer(serializers.ModelSerializer):
    nombre_inicio = serializers.SerializerMethodField()
    nombre_destino = serializers.SerializerMethodField()
    foto_inicio = serializers.SerializerMethodField()
    foto_destino = serializers.SerializerMethodField()
    activo_inicio = serializers.SerializerMethodField()
    activo_destino = serializers.SerializerMethodField()
    ultimo_mensaje = serializers.SerializerMethodField()
    mensajes_count = serializers.SerializerMethodField()

    class Meta:
        model = Conversacion
        fields = '__all__'

    def get_activo_inicio(self, obj):
        return bool(obj.id_usuario_inicio and obj.id_usuario_inicio.activo)

    def get_activo_destino(self, obj):
        return bool(obj.id_usuario_destino and obj.id_usuario_destino.activo)

    def get_ultimo_mensaje(self, obj):
        ultimo = obj.mensaje_set.order_by('-fecha_envio').first()
        return ultimo.contenido if ultimo else None

    def get_mensajes_count(self, obj):
        return obj.mensaje_set.count()


    def is_anonymous(self, obj):
        if obj.id_publicacion and obj.id_publicacion.visibilidad == 'ANONIMO':
            return True
        return False

    def get_nombre_inicio(self, obj):
        if obj.id_usuario_inicio and not obj.id_usuario_inicio.activo:
            return "Usuario eliminado"
        if self.is_anonymous(obj):
            return "Usuario Anónimo"
        if obj.id_usuario_inicio:
            return obj.id_usuario_inicio.nombre or obj.id_usuario_inicio.username
        return "Usuario eliminado"

    def get_nombre_destino(self, obj):
        if obj.id_usuario_destino and not obj.id_usuario_destino.activo:
            return "Usuario eliminado"
        if self.is_anonymous(obj):
            return "Autor Anónimo"
        if obj.id_usuario_destino:
            return obj.id_usuario_destino.nombre or obj.id_usuario_destino.username
        return "Usuario eliminado"

    def get_foto_inicio(self, obj):
        if self.is_anonymous(obj):
            return None
        if obj.id_usuario_inicio and not obj.id_usuario_inicio.activo:
            return None
        return obj.id_usuario_inicio.foto_perfil if obj.id_usuario_inicio else None

    def get_foto_destino(self, obj):
        if self.is_anonymous(obj):
            return None
        if obj.id_usuario_destino and not obj.id_usuario_destino.activo:
            return None
        return obj.id_usuario_destino.foto_perfil if obj.id_usuario_destino else None

class MensajeSerializer(serializers.ModelSerializer):
    nombre_usuario = serializers.SerializerMethodField()

    class Meta:
        model = Mensaje
        fields = '__all__'

    def get_nombre_usuario(self, obj):
        # Para saber si ocultar, revisamos la conversacion
        if obj.id_conversacion and obj.id_conversacion.id_publicacion and obj.id_conversacion.id_publicacion.visibilidad == 'ANONIMO':
            if obj.id_usuario_id == obj.id_conversacion.id_usuario_inicio_id:
                return "Usuario Anónimo"
            else:
                return "Autor Anónimo"
        return obj.id_usuario.nombre if obj.id_usuario else None

class NotificacionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notificacion
        fields = '__all__'
