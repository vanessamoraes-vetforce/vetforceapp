import { useParams, useNavigate, Navigate } from 'react-router-dom';
import { useEffect } from 'react';

const LegacyLessonRedirect = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  useEffect(() => {
    if (id) {
      // Redirecionar de /lesson/:id para /tracks/A/lessons/:id
      navigate(`/tracks/A/lessons/${id}`, { replace: true });
    }
  }, [id, navigate]);

  return null;
};

export default LegacyLessonRedirect;
