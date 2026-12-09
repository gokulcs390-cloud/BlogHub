from django.shortcuts import render

# Create your views here.

from rest_framework import viewsets
from rest_framework.parsers import MultiPartParser, FormParser
from .models import BlogPost
from .serializers import BlogPostSerializer
from django.contrib.auth.models import User
from rest_framework.permissions import IsAdminUser
from .admin_serializers import AdminUserSerializer
from rest_framework.generics import ListAPIView
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAdminUser
from django.contrib.auth.models import User


class BlogPostViewSet(viewsets.ModelViewSet):

    queryset = BlogPost.objects.all().order_by('-publish_date')

    serializer_class = BlogPostSerializer

    parser_classes = [MultiPartParser, FormParser]

class AdminUserListView(ListAPIView):

    queryset = User.objects.all().order_by('id')

    serializer_class = AdminUserSerializer

    permission_classes = [IsAdminUser]

class AdminUserDeleteView(APIView):

    permission_classes = [IsAdminUser]

    def delete(self, request, user_id):

        try:
            user = User.objects.get(id=user_id)

            # Admin cannot delete their own account
            if user.id == request.user.id:
                return Response(
                    {"error": "You cannot delete your own account."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Prevent deleting another admin
            if user.is_staff:
                return Response(
                    {"error": "You cannot delete another admin account."},
                    status=status.HTTP_403_FORBIDDEN
                )

            user.delete()

            return Response(
                {"message": "User deleted successfully!"},
                status=status.HTTP_200_OK
            )

        except User.DoesNotExist:
            return Response(
                {"error": "User not found."},
                status=status.HTTP_404_NOT_FOUND
            )