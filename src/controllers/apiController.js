import { listScreenings, createScreening } from '../services/screeningService.js';
import { analyzeDrMetrics } from '../services/drService.js';
import { analyzeRetinalImage, getRandomSampleImage } from '../services/imageAnalysisService.js';

export const getScreenings = async (req, res, next) => {
  try {
    const screenings = await listScreenings({ userId: req.session.user.id, role: req.session.user.role });
    res.json({ status: 'ok', data: screenings });
  } catch (error) {
    next(error);
  }
};

export const createScreeningEndpoint = async (req, res, next) => {
  try {
    const screening = await createScreening({ user: req.session.user, payload: req.body });
    res.status(201).json({ status: 'created', data: screening });
  } catch (error) {
    next(error);
  }
};

export const analyzeScreening = async (req, res, next) => {
  try {
    const metrics = {
      microaneurysms: req.body.microaneurysms,
      hemorrhages: req.body.hemorrhages,
      macularEdema: req.body.macularEdema,
      neovascularization: req.body.neovascularization,
      visualAcuityLoss: req.body.visualAcuityLoss,
      hbA1c: req.body.hbA1c,
      systolicBp: req.body.systolicBp,
    };
    const analysis = analyzeDrMetrics(metrics);
    res.json({ status: 'ok', data: analysis });
  } catch (error) {
    next(error);
  }
};

export const analyzeImageUpload = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        status: 'error',
        message: 'No image file uploaded.'
      });
    }

    // Check if user wants consistent results (default: true)
    const useConsistent = req.body.consistent !== 'false';
    
    // Analyze the uploaded image
    const analysis = await analyzeRetinalImage(req.file.filename, useConsistent);
    
    // Create screening record if requested
    if (req.body.saveScreening === 'true') {
      const screening = await createScreening({
        user: req.session.user,
        payload: {
          ...analysis.metrics,
          imageFile: req.file.filename,
          imageOriginalName: req.file.originalname
        }
      });
      
      return res.json({
        status: 'created',
        data: {
          ...analysis,
          screening: screening
        }
      });
    }

    res.json({ 
      status: 'ok', 
      data: {
        ...analysis,
        uploadedFile: {
          filename: req.file.filename,
          originalname: req.file.originalname,
          size: req.file.size
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getSampleImage = async (req, res, next) => {
  try {
    const sample = await getRandomSampleImage();
    res.json({ status: 'ok', data: sample });
  } catch (error) {
    next(error);
  }
};
