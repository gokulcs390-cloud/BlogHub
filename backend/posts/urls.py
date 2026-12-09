
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import BlogPostViewSet, AdminUserListView
from .auth_views import RegisterView, LoginView
from .views import AdminUserDeleteView

router = DefaultRouter()
router.register('posts', BlogPostViewSet, basename='posts')

urlpatterns = [
    path('', include(router.urls)),
    path("register/", RegisterView.as_view(), name="register"),
    path("login/", LoginView.as_view(), name="login"),
    path("admin/users/", AdminUserListView.as_view(), name="admin-users"),
    path("admin/users/<int:user_id>/delete/",AdminUserDeleteView.as_view(),name="admin-delete-user"),
]
