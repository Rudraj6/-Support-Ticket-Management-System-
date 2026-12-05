import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getTicket, updateTicket } from '../api/tickets';
import { getErrorMessage } from '../api/client';
import { useToast } from '../context/ToastContext';
import PageLayout from '../components/PageLayout';
import TicketForm from '../components/TicketForm';
import Spinner from '../components/Spinner';

export default function EditTicket() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    getTicket(id)
      .then(({ data }) => {
        const value = data.data.ticket;
        if (value.status !== 'Open') {
          navigate(`/tickets/${id}`, { replace: true });
          return;
        }
        setTicket(value);
      })
      .catch((failure) => setError(getErrorMessage(failure)));
  }, [id, navigate]);
  async function submit(values) {
    const { data } = await updateTicket(id, values);
    toast('Your ticket has been updated.');
    navigate(`/tickets/${data.data.ticket._id}`);
  }
  if (error)
    return (
      <PageLayout>
        <div className="error-card" role="alert">
          <h1>Ticket unavailable</h1>
          <p>{error}</p>
          <button className="button button-secondary" onClick={() => navigate('/dashboard')}>
            Back to tickets
          </button>
        </div>
      </PageLayout>
    );
  if (!ticket)
    return (
      <PageLayout>
        <Spinner fullPage label="Loading ticket" />
      </PageLayout>
    );
  return (
    <PageLayout>
      <TicketForm
        heading="Add more detail."
        subtitle="You can update your ticket while it’s still open."
        initialValues={{
          title: ticket.title,
          description: ticket.description,
          priority: ticket.priority,
        }}
        onSubmit={submit}
        submitLabel="Save changes"
      />
    </PageLayout>
  );
}
