import React from "react";
import { Modal, Button, Form, Row, Col } from "react-bootstrap";

function SparePartsFormModal({
  show,
  form,
  onChange,
  onSubmit,
  onCancel,
  isSaving = false,
}) {
  const numberFields = new Set([
    "installed_qty",
    "availability",
    "ordered_quantity",
    "unit_price",
  ]);

  return (
    <Modal show={show} onHide={onCancel} backdrop="static" keyboard={false} centered>
      <Modal.Header>
        <Modal.Title>{form?.id ? "Update Spare Part" : "Add Spare Part"}</Modal.Title>
        <Button variant="close" onClick={onCancel} aria-label="Close" />
      </Modal.Header>
      <Modal.Body>
        <Form onSubmit={onSubmit}>
          <Row>
            {Object.keys(form || {})
              .filter((key) => key !== "id")
              .map((field) => (
                <Col md={6} key={field} className="mb-3">
                  <Form.Label htmlFor={field} className="fw-semibold">
                    {field
                      .replace(/_/g, " ")
                      .replace(/\b\w/g, (l) => l.toUpperCase())}
                  </Form.Label>
                  <Form.Control
                    id={field}
                    name={field}
                    placeholder={`Enter ${field.replace(/_/g, " ")}`}
                    value={form[field] ?? ""}
                    onChange={onChange}
                    type={numberFields.has(field) ? "number" : "text"}
                  />
                </Col>
              ))}
          </Row>
          <div className="d-flex justify-content-between">
            <Button type="submit" variant="primary" disabled={isSaving}>
              {isSaving ? "Saving..." : form?.id ? "Update" : "Add"}
            </Button>
            <Button variant="secondary" onClick={onCancel} disabled={isSaving}>
              Cancel
            </Button>
          </div>
        </Form>
      </Modal.Body>
    </Modal>
  );
}

export default SparePartsFormModal;


