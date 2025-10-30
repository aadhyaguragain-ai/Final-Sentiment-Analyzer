from django.urls import path
from . import views

urlpatterns = [
    path('analyze/', views.analyze_sentiment, name='analyze'),
    path('health/', views.health_check, name='health'),
    path('register/', views.register_user, name='register'),
    path('login/', views.login_user, name='login'),
    path('logout/', views.logout_user, name='logout'),
    path('save/', views.save_analysis, name='save'),
    path('saved/', views.get_saved_analyses, name='saved'),
    path('check-auth/', views.check_auth, name='check_auth'),
]