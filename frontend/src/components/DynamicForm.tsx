'use client';

import { useState, useEffect, useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  Box,
  TextField,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  FormHelperText,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormLabel,
  Paper,
  Typography,
  Alert,
  CircularProgress,
} from '@mui/material';
import { FormField, FormValues } from '@/types/form.types';

const DynamicForm = () => {
  const [formFields, setFormFields] = useState<FormField[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null,
  );

  useEffect(() => {
    // Load form configuration from JSON file
    const loadFormConfig = async () => {
      try {
        const response = await fetch('/form-config.json');
        const config = await response.json();
        setFormFields(config.data);
        
        // Load from localStorage if available (overrides JSON)
        const savedFields = localStorage.getItem('formFields');
        if (savedFields) {
          try {
            const parsed = JSON.parse(savedFields);
            setFormFields(parsed);
          } catch (error) {
            console.error('Error parsing saved form fields:', error);
          }
        }
      } catch (error) {
        console.error('Error loading form config:', error);
        // Fallback to default config
        setFormFields([
          {
            id: 1,
            name: 'Full Name',
            fieldType: 'TEXT',
            minLength: 1,
            maxLength: 100,
            defaultValue: 'John Doe',
            required: true,
          },
          {
            id: 2,
            name: 'Email',
            fieldType: 'TEXT',
            minLength: 1,
            maxLength: 50,
            defaultValue: 'hello@mail.com',
            required: true,
          },
          {
            id: 6,
            name: 'Gender',
            fieldType: 'LIST',
            defaultValue: '1',
            required: true,
            listOfValues1: ['Male', 'Female', 'Others'],
          },
          {
            id: 7,
            name: 'Love React?',
            fieldType: 'RADIO',
            defaultValue: '1',
            required: true,
            listOfValues1: ['Yes', 'No'],
          },
        ]);
      }
    };
    
    loadFormConfig();
  }, []);

  const emailFieldName = useMemo(() => {
    const emailField = formFields.find((field) => field.name.toLowerCase().includes('email'));
    return emailField?.name;
  }, [formFields]);

  // Generate validation schema dynamically
  const validationSchema = useMemo(() => {
    if (formFields.length === 0) {
      return yup.object().shape({});
    }
    
    const schema: any = {};
    
    formFields.forEach((field) => {
      let fieldSchema = yup.string();
      
      if (field.required) {
        fieldSchema = fieldSchema.required(`${field.name} is required`);
      }
      
      if (field.fieldType === 'TEXT') {
        if (field.minLength) {
          fieldSchema = fieldSchema.min(
            field.minLength,
            `${field.name} must be at least ${field.minLength} characters`
          );
        }
        if (field.maxLength) {
          fieldSchema = fieldSchema.max(
            field.maxLength,
            `${field.name} must be at most ${field.maxLength} characters`
          );
        }
        if (field.name.toLowerCase().includes('email')) {
          fieldSchema = fieldSchema.email('Please enter a valid email address');
        }
      }
      
      schema[field.name] = fieldSchema;
    });
    
    return yup.object().shape(schema);
  }, [formFields]);

  const defaultValues = useMemo(() => {
    return formFields.reduce((acc, field) => {
      // For LIST fields, check if defaultValue matches one of the list values
      const safeDefault = field.defaultValue ?? '';

      if (field.fieldType === 'LIST' && field.listOfValues1) {
        const isValidDefault = field.listOfValues1.includes(safeDefault);
        acc[field.name] = isValidDefault ? safeDefault : '';
      } else {
        acc[field.name] = safeDefault;
      }
      return acc;
    }, {} as FormValues);
  }, [formFields]);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormValues>({
    resolver: yupResolver(validationSchema),
    defaultValues,
  });

  // Update form when formFields change
  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  const onSubmit = async (data: FormValues) => {
    setFeedback(null);
    setIsLoading(true);
    try {
      const savedSubmissions: FormValues[] = JSON.parse(
        localStorage.getItem('formSubmissions') || '[]',
      );

      let normalizedEmail: string | null = null;
      if (emailFieldName && data[emailFieldName]) {
        normalizedEmail = (data[emailFieldName] as string).trim().toLowerCase();
        const alreadyRegistered = savedSubmissions.some((submission) => {
          const submissionEmail =
            (submission.__normalizedEmail as string) ||
            (submission[emailFieldName] as string) ||
            (submission.Email as string) ||
            (submission.email as string);
          return submissionEmail?.toLowerCase() === normalizedEmail;
        });

        if (alreadyRegistered) {
          setFeedback({
            type: 'error',
            message: 'This email is already registered. Please place an order or use a different email.',
          });
          setIsLoading(false);
          return;
        }
      }

      savedSubmissions.push({
        ...data,
        ...(normalizedEmail ? { __normalizedEmail: normalizedEmail } : {}),
        submittedAt: new Date().toISOString(),
      });
      localStorage.setItem('formSubmissions', JSON.stringify(savedSubmissions));

      setFeedback({
        type: 'success',
        message: 'Signup successful! Please proceed to create an order.',
      });
      reset(defaultValues);
      setIsLoading(false);
    } catch (error) {
      console.error('Error submitting form:', error);
      setIsLoading(false);
      setFeedback({
        type: 'error',
        message: 'Something went wrong while submitting the form. Please try again.',
      });
    }
  };

  const renderField = (field: FormField) => {
    const fieldName = field.name;
    const error = errors[fieldName];

    switch (field.fieldType) {
      case 'TEXT':
        return (
          <Controller
            key={field.id}
            name={fieldName}
            control={control}
            render={({ field: controllerField }) => (
              <TextField
                {...controllerField}
                fullWidth
                label={field.name}
                variant="outlined"
                required={field.required}
                error={!!error}
                helperText={error?.message as string}
                inputProps={{
                  minLength: field.minLength,
                  maxLength: field.maxLength,
                }}
                sx={{ mb: 2 }}
              />
            )}
          />
        );

      case 'LIST':
        return (
          <Controller
            key={field.id}
            name={fieldName}
            control={control}
            render={({ field: controllerField }) => {
              return (
                <FormControl
                  fullWidth
                  required={field.required}
                  error={!!error}
                  variant="outlined"
                  sx={{ mb: 2 }}
                >
                  <InputLabel 
                    id={`${fieldName}-label`}
                    shrink={true}
                  >
                    {field.name}
                  </InputLabel>
                  <Select
                    {...controllerField}
                    labelId={`${fieldName}-label`}
                    label={field.name}
                    value={controllerField.value || ''}
                    displayEmpty
                    renderValue={(selected) => {
                      if (!selected) {
                        return <em style={{ color: '#9e9e9e' }}>Select {field.name}</em>;
                      }
                      return selected;
                    }}
                >
                    <MenuItem value="" disabled>
                      <em>Select {field.name}</em>
                    </MenuItem>
                    {field.listOfValues1?.map((value, index) => (
                      <MenuItem key={index} value={value}>
                        {value}
                      </MenuItem>
                    ))}
                  </Select>
                  {error && <FormHelperText>{error.message as string}</FormHelperText>}
                </FormControl>
              );
            }}
          />
        );

      case 'RADIO':
        return (
          <Controller
            key={field.id}
            name={fieldName}
            control={control}
            render={({ field: controllerField }) => (
              <FormControl
                component="fieldset"
                required={field.required}
                error={!!error}
                sx={{ mb: 2 }}
              >
                <FormLabel component="legend">{field.name}</FormLabel>
                <RadioGroup
                  {...controllerField}
                  row
                  defaultValue={field.defaultValue || ''}
                >
                  {field.listOfValues1?.map((value, index) => (
                    <FormControlLabel
                      key={index}
                      value={value}
                      control={<Radio />}
                      label={value}
                    />
                  ))}
                </RadioGroup>
                {error && (
                  <FormHelperText error>{error.message as string}</FormHelperText>
                )}
              </FormControl>
            )}
          />
        );

      default:
        return null;
    }
  };

  return (
    <Box>
      <Paper elevation={3} sx={{ p: 4 }}>
        <form onSubmit={handleSubmit(onSubmit)}>
          {formFields.map((field) => renderField(field))}

          <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              size="large"
              disabled={isLoading}
              sx={{ flex: 1 }}
            >
              {isLoading ? <CircularProgress size={24} /> : 'Submit'}
            </Button>
            <Button
              type="button"
              variant="outlined"
              color="secondary"
              size="large"
              onClick={() => reset()}
              disabled={isLoading}
            >
              Reset
            </Button>
          </Box>
        </form>

        {feedback && (
          <Alert severity={feedback.type} sx={{ mt: 3 }} onClose={() => setFeedback(null)}>
            {feedback.message}
          </Alert>
        )}
      </Paper>
    </Box>
  );
};

export default DynamicForm;

