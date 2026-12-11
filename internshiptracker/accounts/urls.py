from django.urls import path
from . import views
from django.conf import settings
from django.conf.urls.static import static
from django.views.generic import TemplateView

urlpatterns = [
    path('', views.home, name='home'), 
    path('home/', views.home, name='home_page'),
    path('login/', views.login_page, name='login'), 
    path('signup/', views.signup_page, name='signup'), 
    path('main/', views.main_page, name='main'),
    path('internships/<int:pk>/edit/', views.edit_internship, name='edit_internship'),
    path('internships/<int:pk>/delete/', views.delete_internship, name='delete_internship'),
    path('profile/', views.edit_profile, name='edit_profile'),
    path('logout/', views.logout_page, name='logout'),
    path('sw.js', TemplateView.as_view(template_name='sw.js', content_type='application/x-javascript')),
] + static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)