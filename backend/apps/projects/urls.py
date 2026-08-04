from django.urls import path
from . import views

urlpatterns = [
    path('', views.project_list, name='project-list'),
    path('<str:project_id>/', views.project_detail, name='project-detail'),
    path('<str:project_id>/files/', views.project_files, name='project-files'),
    path('<str:project_id>/files/<path:file_path>/', views.project_file_content, name='project-file-content'),
    path('<str:project_id>/decisions/', views.project_decisions, name='project-decisions'),
    path('<str:project_id>/tech-debt/', views.project_tech_debt, name='project-tech-debt'),
    # Preview / Live Run
    path('<str:project_id>/preview/start/', views.project_preview_start, name='project-preview-start'),
    path('<str:project_id>/preview/stop/', views.project_preview_stop, name='project-preview-stop'),
    path('<str:project_id>/preview/status/', views.project_preview_status, name='project-preview-status'),
]
